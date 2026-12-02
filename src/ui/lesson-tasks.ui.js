/**
 * @file src/ui/lesson-tasks.ui.js
 * @description Задачи внутри карточки урока (дирижер).
 */
import { sortNotesForCard, countUndone } from '../features/notes.logic.js';
import { createTaskItem } from './lesson-tasks/lesson-tasks.item.js';
import { renderAddForm } from './lesson-tasks/lesson-tasks.form.js';

export function renderLessonTasks(notes, store, subject, onUpdate) {
    const container = document.createElement('div');
    container.className = 'lesson-tasks-container';

    const isDone = (n) => store.isDone(n);

    const list = document.createElement('div');
    list.className = 'tasks-list';
    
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

    const currentNotes = store.getForSubject(subject);
    const sorted = sortNotesForCard(currentNotes, isDone);
    
    sorted.forEach(note => {
        list.appendChild(createTaskItem(note, store, subject, updateBadge, updateEmptyState, onUpdate));
    });
    
    updateEmptyState();
    container.appendChild(list);

    const addForm = renderAddForm(store, subject, list, updateBadge, updateEmptyState, onUpdate);
    container.appendChild(addForm);

    return { element: container };
}
