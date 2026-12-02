/**
 * @file src/ui/lesson-tasks/lesson-tasks.form.js
 * @description Форма добавления новой задачи в карточке урока.
 */
import { createDatepicker } from '../custom-datepicker.ui.js';
import { getTodayDateString } from '../../features/date.logic.js';
import { createTaskItem } from './lesson-tasks.item.js';

export function renderAddForm(store, subject, list, updateBadge, updateEmptyState, onUpdate) {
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
            
            const newItem = createTaskItem(res.note, store, subject, updateBadge, updateEmptyState, onUpdate);
            newItem.classList.add('animate-in');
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

    return addForm;
}
