/**
 * @file src/features/notes.logic.js
 * @description Чистая логика для заметок: группировка, сортировка, дедлайны.
 */
import { getTodayDateString } from './date.logic.js';

export function formatDeadlineShort(dateStr) {
    if (!dateStr) return '';
    const parts = dateStr.split('-');
    if (parts.length < 3) return dateStr;
    return `${parts[2]}.${parts[1]}`;
}

export function daysBetween(a, b) {
    if (!a || !b) return 0;
    const [ay, am, ad] = a.split('-').map(Number);
    const [by, bm, bd] = b.split('-').map(Number);
    const msA = Date.UTC(ay, am - 1, ad);
    const msB = Date.UTC(by, bm - 1, bd);
    return Math.round((msB - msA) / (1000 * 60 * 60 * 24));
}

export function getDeadlineBadge(note) {
    if (!note.deadline) return null;
    const today = getTodayDateString();
    const diff = daysBetween(today, note.deadline);

    if (diff < 0) return { text: `⚠ ${formatDeadlineShort(note.deadline)}`, type: 'overdue' };
    if (diff === 0) return { text: `⏰ Сегодня`, type: 'today' };
    if (diff <= 3) return { text: `📅 ${formatDeadlineShort(note.deadline)}`, type: 'soon' };
    return { text: `📅 ${formatDeadlineShort(note.deadline)}`, type: 'normal' };
}

export function sortNotesForCard(notes, isDone) {
    const copy = [...notes];
    copy.sort((a, b) => {
        const da = isDone(a) ? 1 : 0;
        const db = isDone(b) ? 1 : 0;
        if (da !== db) return da - db;

        const hasDa = a.deadline ? 1 : 0;
        const hasDb = b.deadline ? 1 : 0;
        if (hasDa !== hasDb) return hasDb - hasDa;
        if (a.deadline && b.deadline) {
            const cmp = a.deadline.localeCompare(b.deadline);
            if (cmp !== 0) return cmp;
        }
        return (a.created_at || '').localeCompare(b.created_at || '');
    });
    return copy;
}

export function sortFreeNotes(notes) {
    return [...notes].sort((a, b) => {
        return (b.created_at || '').localeCompare(a.created_at || '');
    });
}

/**
 * Возвращает ВСЕ незавершённые задачи по предметам.
 * Сначала те, что с дедлайном (от ближайшего), потом без дедлайна.
 */
export function getUnfinishedTasks(tasks, isDone) {
    const unfinished = tasks.filter(t => !isDone(t));
    
    return unfinished.sort((a, b) => {
        const hasDa = a.deadline ? 1 : 0;
        const hasDb = b.deadline ? 1 : 0;
        
        // С дедлайном всегда выше
        if (hasDa !== hasDb) return hasDb - hasDa;
        
        // Если оба с дедлайном — сортируем по дате
        if (a.deadline && b.deadline) {
            return a.deadline.localeCompare(b.deadline);
        }
        
        // Если оба без дедлайна — по дате создания
        return (b.created_at || '').localeCompare(a.created_at || '');
    });
}

export function countUndone(notes, isDone) {
    return notes.reduce((acc, n) => acc + (isDone(n) ? 0 : 1), 0);
}