/**
 * @file src/ui/lesson-tasks/lesson-tasks.item.js
 * @description Рендер одной задачи внутри карточки урока.
 */
import { escapeHTML } from '../../features/sanitize.utils.js';
import { createDeadlineEditor } from '../notes-utils.ui.js';

export function createTaskItem(note, store, subject, updateBadge, updateEmptyState, onUpdate) {
    const isDone = (n) => store.isDone(n);
    const done = isDone(note);
    const item = document.createElement('div');
    item.className = `task-item ${done ? 'is-done' : ''}`;
    if (note.scope === 'group') item.classList.add('is-group');

    const groupBadge = note.scope === 'group' ? `<span class="task-group-badge">👥 Группа</span>` : '';

    item.innerHTML = `
        <label class="task-checkbox-wrapper">
            <input type="checkbox" ${done ? 'checked' : ''}>
            <span class="task-checkbox"></span>
        </label>
        <div class="task-text" contenteditable="true" spellcheck="false">${escapeHTML(note.text)}</div>
        ${groupBadge}
        <div class="task-deadline-slot"></div>
        <button class="task-del-btn" title="Удалить">✖</button>
    `;

    const deadlineSlot = item.querySelector('.task-deadline-slot');
    const deadlineEditor = createDeadlineEditor(note, store, () => {
        document.dispatchEvent(new CustomEvent('notes-updated'));
    });
    deadlineSlot.appendChild(deadlineEditor);

    item.querySelector('input').addEventListener('change', async (e) => {
        e.stopPropagation();
        const isChecked = e.target.checked;
        item.classList.toggle('is-done', isChecked);
        
        const res = await store.toggle(note);
        if (!res.success) {
            e.target.checked = !isChecked;
            item.classList.toggle('is-done', !isChecked);
        } else {
            updateBadge();
            document.dispatchEvent(new CustomEvent('notes-updated'));
        }
    });

    const textEl = item.querySelector('.task-text');
    textEl.addEventListener('click', (e) => e.stopPropagation());
    textEl.addEventListener('blur', async () => {
        const newText = textEl.textContent.trim();
        if (newText === note.text) return;
        if (!newText) { textEl.textContent = note.text; return; }
        
        const res = await store.update(note.id, { text: newText });
        if (res.success) {
            note.text = newText;
            document.dispatchEvent(new CustomEvent('notes-updated'));
        } else {
            textEl.textContent = note.text;
        }
    });
    textEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); textEl.blur(); }
    });

    item.querySelector('.task-del-btn').addEventListener('click', async (e) => {
        e.stopPropagation();
        item.classList.add('removing');
        
        const res = await store.remove(note.id);
        if (res.success) {
            setTimeout(() => {
                item.remove();
                updateBadge();
                updateEmptyState();
                document.dispatchEvent(new CustomEvent('notes-updated'));
            }, 250);
        } else {
            item.classList.remove('removing');
        }
    });

    return item;
}
