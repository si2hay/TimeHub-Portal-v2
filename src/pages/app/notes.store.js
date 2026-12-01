/**
 * @file src/pages/app/notes.store.js
 * @description Кэш заметок и задач. Один запрос при старте, дальше — точечные mutate.
 * Работает с personal и group записями через RLS на стороне Supabase.
 */
import {
    getAllNotes,
    getMyGroupDoneNotes,
    createNote,
    updateNote,
    deleteNote,
    toggleGroupNoteDone
} from '../../api/notes.api.js';

export function createNotesStore(userId) {
    /** @type {Array|null} */
    let notes = null;
    /** @type {Set<string>} */
    let groupDoneSet = new Set();
    let loadingPromise = null;

    /**
     * Проверяет, выполнена ли заметка текущим юзером.
     * - personal → флаг is_done в самой записи
     * - group    → наличие строки в note_done
     */
    function isDone(note) {
        if (!note) return false;
        if (note.scope === 'personal') return !!note.is_done;
        return groupDoneSet.has(note.id);
    }

    function setLocalDone(note, done) {
        if (note.scope === 'personal') {
            note.is_done = done;
        } else {
            if (done) groupDoneSet.add(note.id);
            else groupDoneSet.delete(note.id);
        }
    }

    return {
        async init() {
            if (notes !== null) return;
            if (loadingPromise) return loadingPromise;
            loadingPromise = (async () => {
                const [fetchedNotes, doneIds] = await Promise.all([
                    getAllNotes(),
                    getMyGroupDoneNotes(userId)
                ]);
                notes = fetchedNotes;
                groupDoneSet = new Set(doneIds);
                loadingPromise = null;
            })();
            return loadingPromise;
        },

        /** Все записи (для админки / модалки «все дедлайны»). */
        getAll() {
            return notes || [];
        },

        /** Задачи по конкретному предмету (для карточки урока). */
        getForSubject(subject) {
            if (!notes || !subject) return [];
            const key = String(subject).trim();
            return notes.filter(n => n.subject === key);
        },

        /** Свободные заметки без привязки к предмету (subject = null). */
        getFreeNotes() {
            if (!notes) return [];
            return notes.filter(n => !n.subject);
        },

        /** Все задачи, привязанные к предметам (не свободные заметки). */
        getAllTasks() {
            if (!notes) return [];
            return notes.filter(n => !!n.subject);
        },

        isDone,

        /**
         * Создаёт личную задачу/заметку.
         * Для групповых — используй admin-версию (см. notes.admin.js).
         */
        async createPersonal({ subject = null, text, deadline = null }) {
            const res = await createNote({
                subject,
                text,
                deadline,
                scope: 'personal'
            }, userId);

            if (res.success && res.note) {
                if (!notes) notes = [];
                notes.push(res.note);
            }
            return res;
        },

        /** Обновляет текст / дедлайн (работает и для group — RLS проверит права). */
        async update(id, updates) {
            const res = await updateNote(id, updates);
            if (!res.success) return res;

            const note = (notes || []).find(n => n.id === id);
            if (note) {
                if (typeof updates.text === 'string') note.text = updates.text;
                if ('deadline' in updates) note.deadline = updates.deadline || null;
                if ('is_done' in updates) note.is_done = !!updates.is_done;
                note.updated_at = new Date().toISOString();
            }
            return res;
        },

        /** Удаляет заметку (и, каскадно, её note_done-строки в БД). */
        async remove(id) {
            const res = await deleteNote(id);
            if (!res.success) return res;

            if (notes) notes = notes.filter(n => n.id !== id);
            groupDoneSet.delete(id);
            return res;
        },

        /** Переключает выполнение. Возвращает новое состояние. */
        async toggle(note) {
            const next = !isDone(note);

            if (note.scope === 'personal') {
                const res = await updateNote(note.id, { is_done: next });
                if (!res.success) return res;
            } else {
                const res = await toggleGroupNoteDone(note.id, userId, next);
                if (!res.success) return res;
            }

            setLocalDone(note, next);
            return { success: true, done: next };
        }
    };
}