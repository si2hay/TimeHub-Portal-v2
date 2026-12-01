/**
 * @file src/ui/lesson-tasks.ui.js
 * @description Задачи внутри карточки урока.
 */
import { escapeHTML } from '../features/sanitize.utils.js';
import { sortNotesForCard, getDeadlineBadge, countUndone } from '../features/notes.logic.js';
import { getTodayDateString } from '../features/date.logic.js';
import { createDatepicker } from './custom-datepicker.ui.js';
import { createDeadlineEditor } from './notes-utils.ui.js';

export function renderLessonTasks(notes, store, subject, onUpdate) {
    const container = document.createElement('div');
    container.className = 'lesson-tasks-container';

    const isDone = (n) => store.isDone(n);

    const list = document.createElement('div');
    list.className = 'tasks-list';
    
    // Добавляем пустое состояние в DOM сразу
    const emptyMsg = document.createElement('div');
    emptyMsg.className = 'task-empty';
    emptyMsg.textContent = 'Задач пока нет. Запиши, что нужно сделать 👇';
    list.appendChild(emptyMsg);

    const updateEmptyState = () => {
        const hasItems = list.querySelectorAll('.task-item').length > 0;
        list.classList.toggle('is-empty', !hasItems);
    };

    const updateBadge = () => {
        const card = container.closest('.schedule-card');
        if (card) {
            const taskBadge = card.querySelector('.task-badge');
            if (taskBadge) {
                const undone = countUndone(store.getForSubject(subject), isDone);
                taskBadge.textContent = undone > 0 ? `📝 ${undone}` : `📝`;
                if (undone === 0) taskBadge.classList.add('empty-badge');
                else taskBadge.classList.remove('empty-badge');
            }
        }
    };

    const createTaskItem = (note, animate = false) => {
        const item = document.createElement('div');
        const done = isDone(note);
        item.className = `task-item ${done ? 'is-done' : ''}`;
        if (animate) item.classList.add('animate-in');
        if (note.scope === 'group') item.classList.add('is-group');

        // Плашка группы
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
            }
            else textEl.textContent = note.text;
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
    };

    const currentNotes = store.getForSubject(subject);
    const sorted = sortNotesForCard(currentNotes, isDone);
    
    sorted.forEach(note => list.appendChild(createTaskItem(note)));
    updateEmptyState();
    
    container.appendChild(list);

    const addForm = document.createElement('div');
    addForm.className = 'task-add-form';
    addForm.addEventListener('click', (e) => e.stopPropagation());
    
    addForm.innerHTML = `
        <input type="text" class="task-input" placeholder="+ Новая задача..." maxlength="200">
        <div class="task-date-container" id="task-date-${Math.random().toString(36).substr(2, 9)}"></div>
        <button class="task-add-btn">Добавить</button>
    `;

    const input = addForm.querySelector('.task-input');
    const dateContainer = addForm.querySelector('.task-date-container');
    const btn = addForm.querySelector('.task-add-btn');
    
    let selectedDeadline = null;

    const dp = createDatepicker(getTodayDateString(), (dateVal) => {
        selectedDeadline = dateVal;
    }, `task-dp-${Date.now()}`, 'right');
    
    const capsule = dp.querySelector('.datepicker-capsule');
    capsule.style.padding = '8px 10px';
    capsule.style.fontSize = 'calc(12px * var(--font-scale))';
    capsule.style.background = 'rgba(0, 0, 0, 0.3)';
    capsule.style.border = '1px solid var(--border-color)';
    
    dateContainer.appendChild(dp);

    const handleAdd = async () => {
        const text = input.value.trim();
        if (!text) return;

        btn.disabled = true;
        const res = await store.createPersonal({ subject, text, deadline: selectedDeadline });
        btn.disabled = false;

        if (res.success) {
            input.value = '';
            selectedDeadline = null;
            dp.updateDate(getTodayDateString());
            
            const newItem = createTaskItem(res.note, true);
            list.appendChild(newItem);
            
            updateBadge();
            updateEmptyState();
            document.dispatchEvent(new CustomEvent('notes-updated'));
        } else {
            alert('Ошибка: ' + (res.error?.message || 'не удалось добавить'));
        }
    };

    btn.addEventListener('click', handleAdd);
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') handleAdd(); });

    container.appendChild(addForm);

    return { element: container };
}