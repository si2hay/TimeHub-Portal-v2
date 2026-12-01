/**
 * @file src/ui/notes-utils.ui.js
 * @description Общие UI-утилиты для заметок (календарь дедлайна).
 */
import { createDatepicker } from './custom-datepicker.ui.js';
import { getDeadlineBadge } from '../features/notes.logic.js';
import { getTodayDateString } from '../features/date.logic.js';

export function createDeadlineEditor(note, store, onUpdate) {
    const wrapper = document.createElement('div');
    wrapper.className = 'deadline-editor-wrapper';

    const initialDate = note.deadline || getTodayDateString();
    
    // Создаем календарь с поддержкой очистки
    const dp = createDatepicker(initialDate, async (newDate) => {
        if (note.deadline === newDate) return;
        
        const res = await store.update(note.id, { deadline: newDate });
        if (res.success) {
            note.deadline = newDate;
            updateBadge(); 
            onUpdate();
        }
    }, `dp-${note.id}`, 'right', true);

    const capsule = dp.querySelector('.datepicker-capsule');
    const textEl = capsule.querySelector('.date-text');
    
    // Скрываем стандартную иконку календаря
    const icon = capsule.querySelector('.calendar-icon');
    if (icon) icon.style.display = 'none';

    const updateBadge = () => {
        const badge = getDeadlineBadge(note);
        
        capsule.classList.forEach(cls => {
            if (cls.startsWith('badge-') || cls === 'task-deadline') {
                capsule.classList.remove(cls);
            }
        });

        capsule.classList.add('task-deadline');
        
        if (badge) {
            capsule.classList.add(`badge-${badge.type}`);
            textEl.textContent = badge.text;
        } else {
            capsule.classList.add('badge-normal');
            textEl.textContent = '📅 Дедлайн';
        }
    };

    updateBadge();
    wrapper.appendChild(dp);
    
    return wrapper;
}