/**
 * @file src/ui/offcanvas/all-notes.ui.js
 * @description Модальное окно со всеми задачами и заметками пользователя.
 */
import { escapeHTML } from '../../features/sanitize.utils.js';
import { sortNotesForCard } from '../../features/notes.logic.js';
import { createDeadlineEditor } from '../notes-utils.ui.js';

export function renderAllNotesModal(store) {
    const container = document.createElement('div');
    container.className = 'all-notes-modal';

    const renderContent = () => {
        const isDone = (n) => store.isDone(n);
        const allTasks = store.getAllTasks();
        const freeNotes = store.getFreeNotes().sort((a, b) => (b.created_at || '').localeCompare(a.created_at || ''));

        const tasksBySubject = {};
        allTasks.forEach(task => {
            if (!tasksBySubject[task.subject]) tasksBySubject[task.subject] = [];
            tasksBySubject[task.subject].push(task);
        });

        let tasksHtml = '';
        Object.keys(tasksBySubject).sort().forEach(subject => {
            const subjectTasks = sortNotesForCard(tasksBySubject[subject], isDone);
            tasksHtml += `
                <div class="all-notes-group" data-subject="${escapeHTML(subject)}">
                    <div class="all-notes-subject">${escapeHTML(subject)}</div>
                    <div class="all-notes-list">
                        ${subjectTasks.map(task => {
                            const done = isDone(task);
                            const groupBadge = task.scope === 'group' ? `<span class="task-group-badge">👥 Группа</span>` : '';
                            return `
                                <div class="task-item animate-in ${done ? 'is-done' : ''} ${task.scope === 'group' ? 'is-group' : ''}" data-id="${task.id}">
                                    <label class="task-checkbox-wrapper">
                                        <input type="checkbox" class="all-notes-checkbox" ${done ? 'checked' : ''}>
                                        <span class="task-checkbox"></span>
                                    </label>
                                    <div class="task-text">${escapeHTML(task.text)}</div>
                                    ${groupBadge}
                                    <div class="task-deadline-slot"></div>
                                    <button class="task-del-btn" title="Удалить">✖</button>
                                </div>
                            `;
                        }).join('')}
                    </div>
                </div>
            `;
        });

        let freeNotesHtml = '';
        if (freeNotes.length > 0) {
            freeNotesHtml = `
                <div class="all-notes-group" data-free="true">
                    <div class="all-notes-subject">📝 Свободные заметки</div>
                    <div class="all-notes-list">
                        ${freeNotes.map(note => `
                            <div class="task-item free-note-item animate-in" data-id="${note.id}">
                                <div class="task-text">${escapeHTML(note.text)}</div>
                                <button class="task-del-btn" title="Удалить">✖</button>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
        }

        if (!tasksHtml && !freeNotesHtml) {
            container.innerHTML = `<div class="admin-placeholder" style="padding: 40px 0;">У тебя пока нет ни задач, ни заметок.</div>`;
            return;
        }

        container.innerHTML = `
            <div class="all-notes-body">
                ${tasksHtml}
                ${freeNotesHtml}
            </div>
        `;

        container.querySelectorAll('.task-item').forEach(item => {
            const id = item.dataset.id;
            const isFree = item.classList.contains('free-note-item');
            
            if (!isFree) {
                const note = allTasks.find(n => n.id === id);
                
                const checkbox = item.querySelector('.all-notes-checkbox');
                checkbox.addEventListener('change', async (e) => {
                    const isChecked = e.target.checked;
                    item.classList.toggle('is-done', isChecked);
                    const res = await store.toggle(note);
                    if (!res.success) {
                        e.target.checked = !isChecked;
                        item.classList.toggle('is-done', !isChecked);
                    } else {
                        document.dispatchEvent(new CustomEvent('notes-updated'));
                    }
                });

                const deadlineSlot = item.querySelector('.task-deadline-slot');
                deadlineSlot.appendChild(createDeadlineEditor(note, store, () => {
                    document.dispatchEvent(new CustomEvent('notes-updated'));
                }));
            } else {
                const textEl = item.querySelector('.task-text');
                textEl.contentEditable = "true";
                textEl.addEventListener('blur', async () => {
                    const newText = textEl.textContent.trim();
                    const note = freeNotes.find(n => n.id === id);
                    if (newText === note.text) return;
                    if (!newText) { textEl.textContent = note.text; return; }
                    
                    const res = await store.update(id, { text: newText });
                    if (res.success) {
                        note.text = newText;
                        document.dispatchEvent(new CustomEvent('notes-updated'));
                    } else {
                        textEl.textContent = note.text;
                    }
                });
            }

            item.querySelector('.task-del-btn').addEventListener('click', async () => {
                item.classList.add('removing');
                const res = await store.remove(id);
                if (res.success) {
                    setTimeout(() => {
                        item.remove();
                        const group = container.querySelector(`.all-notes-group[data-subject="${escapeHTML(allTasks.find(n => n.id === id)?.subject || '')}"]`) || container.querySelector('.all-notes-group[data-free="true"]');
                        
                        if (group && group.querySelectorAll('.task-item').length === 0) {
                            group.classList.add('removing');
                            setTimeout(() => group.remove(), 250);
                        }
                        
                        setTimeout(() => {
                            if (!container.querySelector('.task-item')) renderContent();
                        }, 300);
                        
                        document.dispatchEvent(new CustomEvent('notes-updated'));
                    }, 250);
                } else {
                    item.classList.remove('removing');
                }
            });
        });
    };

    renderContent();

    const updateListener = (e) => {
        if (e.target === document || !e.target.closest('.all-notes-modal')) {
            // renderContent(); 
        }
    };
    document.addEventListener('notes-updated', updateListener);
    
    container.cleanup = () => document.removeEventListener('notes-updated', updateListener);

    return container;
}