/**
 * @file src/api/notes.api.js
 * @description Запросы к БД для заметок и задач (таблица notes + note_done).
 * @exports getAllNotes, getMyGroupDoneNotes, createNote, updateNote, deleteNote, toggleGroupNoteDone
 */
import { supabase } from './supabase-client.js';

// Лимиты совпадают с check-констрейнтами в Postgres
const TEXT_MAX = 200;
const SUBJECT_MAX = 50;

function clampStr(str, max) {
    if (str === null || str === undefined) return '';
    return String(str).trim().slice(0, max);
}

/**
 * Загружает все доступные пользователю записи.
 * RLS уже фильтрует: personal свои + group своей группы.
 */
export async function getAllNotes() {
    const { data, error } = await supabase
        .from('notes')
        .select('*')
        .order('created_at', { ascending: true });

    if (error) {
        console.error('Ошибка загрузки заметок:', error);
        return [];
    }
    return data || [];
}

/**
 * Возвращает массив note_id групповых задач, которые выполнил текущий юзер.
 * @param {string} userId
 * @returns {Promise<string[]>}
 */
export async function getMyGroupDoneNotes(userId) {
    if (!userId) return [];
    const { data, error } = await supabase
        .from('note_done')
        .select('note_id')
        .eq('user_id', userId);

    if (error) {
        console.error('Ошибка загрузки прогресса:', error);
        return [];
    }
    return (data || []).map(r => r.note_id);
}

/**
 * Создаёт заметку или задачу.
 * @param {Object} note { subject?, text, deadline?, scope, group_name? }
 * @param {string} userId
 * @returns {Promise<{success: boolean, note?: Object, error?: any}>}
 */
export async function createNote(note, userId) {
    if (!userId) return { success: false, error: 'Не авторизован' };

    const text = clampStr(note.text, TEXT_MAX);
    if (!text) return { success: false, error: 'Пустой текст' };

    const isPersonal = note.scope === 'personal';

    const payload = {
        subject: note.subject ? clampStr(note.subject, SUBJECT_MAX) || null : null,
        text,
        deadline: note.deadline || null,
        scope: isPersonal ? 'personal' : 'group',
        user_id: isPersonal ? userId : null,
        group_name: isPersonal ? null : (note.group_name || null),
        created_by: userId
    };

    if (!isPersonal && !payload.group_name) {
        return { success: false, error: 'Не указана группа для групповой заметки' };
    }

    const { data, error } = await supabase
        .from('notes')
        .insert([payload])
        .select()
        .single();

    if (error) return { success: false, error };
    return { success: true, note: data };
}

/**
 * Обновляет текст/дедлайн/выполнение personal-заметки.
 * Для групповых задач is_done обновляется через toggleGroupNoteDone.
 */
export async function updateNote(id, updates) {
    const allowed = { updated_at: new Date().toISOString() };

    if (typeof updates.text === 'string') {
        const text = clampStr(updates.text, TEXT_MAX);
        if (!text) return { success: false, error: 'Пустой текст' };
        allowed.text = text;
    }
    if ('deadline' in updates) {
        allowed.deadline = updates.deadline || null;
    }
    if ('is_done' in updates) {
        allowed.is_done = !!updates.is_done;
    }

    const { error } = await supabase.from('notes').update(allowed).eq('id', id);
    return { success: !error, error };
}

export async function deleteNote(id) {
    const { error } = await supabase.from('notes').delete().eq('id', id);
    return { success: !error, error };
}

/**
 * Переключает выполнение групповой задачи для текущего юзера.
 * @param {string} noteId
 * @param {string} userId
 * @param {boolean} done
 */
export async function toggleGroupNoteDone(noteId, userId, done) {
    if (!userId) return { success: false };

    if (done) {
        // upsert на (note_id, user_id) — защита от race condition
        const { error } = await supabase
            .from('note_done')
            .upsert([{ note_id: noteId, user_id: userId }], { onConflict: 'note_id,user_id' });
        return { success: !error, error };
    } else {
        const { error } = await supabase
            .from('note_done')
            .delete()
            .match({ note_id: noteId, user_id: userId });
        return { success: !error, error };
    }
}