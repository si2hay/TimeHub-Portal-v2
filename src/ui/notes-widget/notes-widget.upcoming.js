/**
 * @file src/ui/notes-widget/notes-widget.upcoming.js
 * @description Рендер блока задач по предметам.
 */
import { escapeHTML } from '../../features/sanitize.utils.js';
import { getUnfinishedTasks } from '../../features/notes.logic.js';
import { createDeadlineEditor } from '../notes-utils.ui.js';

export function renderUpcomingSection(store, container, seenUpcomingIds) {
    const tasks = store.getAllTasks();
    const isDone = (n) => store.isDone(n);
    
    const unfinishedTasks = getUnfinishedTasks(tasks, isDone);

    const currentIds = new Set(unfinishedTasks.map(t => t.id));
    for (const id of seenUpcomingIds) {
        if (!currentIds.has(id)) seenUpcomingIds.delete(id);
    }

    if (unfinishedTasks.length === 0) {
        container.style.display = 'none';
        return;
    }
    container.style.display = 'block';

    container.innerHTML = `
        <div class="notes-section-title">📝 Задачи по предметам</div>
        <div class="upcoming-list"></div>
    `;

    const list = container.querySelector('.upcoming-list');
    
    unfinishedTasks.forEach(t => {
        const isNew = !seenUpcomingIds.has(t.id);
        const item = document.createElement('div');
        item.className = 'upcoming-item' + (isNew ? ' animate-in' : '');
        
        const groupBadge = t.scope === 'group' ? `<span class="task-group-badge">👥 Группа</span>` : '';

        item.innerHTML = `
            <div class="upcoming-subject">${escapeHTML(t.subject)} ${groupBadge}</div>
            <div class="upcoming-text">${escapeHTML(t.text)}</div>
            <div class="task-deadline-slot"></div>
        `;
        const deadlineSlot = item.querySelector('.task-deadline-slot');
        deadlineSlot.appendChild(createDeadlineEditor(t, store, () => {
            document.dispatchEvent(new CustomEvent('notes-updated'));
        }));
        list.appendChild(item);

        seenUpcomingIds.add(t.id);
    });
}
