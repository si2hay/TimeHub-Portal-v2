/**
 * @file src/pages/admin/notes.admin.js
 * @description Логика вкладки "Задачи" в админке.
 */
import { getAllNotes, createNote, deleteNote } from '../../api/notes.api.js';
import { renderNotesEditor, renderAdminNotesList, renderAdminNotesSkeleton } from '../../ui/admin-notes.ui.js';
import { getTodayDateString } from '../../features/date.logic.js';

export async function initNotesTab(contentArea, profile) {
    contentArea.innerHTML = '';
    
    const editor = renderNotesEditor(profile);
    contentArea.appendChild(editor);

    const groupSelect = editor.querySelector('#admin-note-group');
    const dateInput = editor.querySelector('#admin-note-date-hidden');
    const subjectInput = editor.querySelector('#admin-notes-subject');
    const textInput = editor.querySelector('#admin-notes-text');
    const addBtn = editor.querySelector('#btn-add-group-note');
    const datePickerWrapper = editor.querySelector('.custom-datepicker-wrapper');

    let allNotes = [];

    const loadNotes = async () => {
        // Ставим таймер на 150мс, чтобы скелетон не мигал, если интернет быстрый
        const skeletonTimer = setTimeout(() => {
            renderAdminNotesSkeleton();
        }, 150);

        // RLS сам отфильтрует: админ видит всё, староста только свою группу
        allNotes = await getAllNotes();
        
        clearTimeout(skeletonTimer);

        // Оставляем только групповые
        const groupNotes = allNotes.filter(n => n.scope === 'group');
        
        renderAdminNotesList(groupNotes, handleDelete);
    };

    const handleDelete = async (id, element) => {
        if (!confirm('Удалить эту задачу для всей группы?')) return;
        
        element.style.opacity = '0.5';
        element.style.pointerEvents = 'none';
        
        const res = await deleteNote(id);
        if (res.success) {
            element.classList.add('removing');
            setTimeout(() => {
                element.remove();
                // Если удалили всё, показываем заглушку
                const list = document.getElementById('admin-notes-list');
                if (list && list.querySelectorAll('.admin-note-item').length === 0) {
                    list.innerHTML = '<div class="admin-placeholder">Групповых задач пока нет.</div>';
                }
            }, 250);
        } else {
            alert('Ошибка удаления');
            element.style.opacity = '1';
            element.style.pointerEvents = 'auto';
        }
    };

    addBtn.addEventListener('click', async () => {
        const group = groupSelect ? groupSelect.value : '';
        const subject = subjectInput.value.trim();
        const text = textInput.value.trim();
        const deadline = dateInput ? dateInput.value : null;

        if (!group) return alert('Выбери группу!');
        if (!subject) return alert('Укажи предмет!');
        if (!text) return alert('Напиши текст задачи!');

        addBtn.disabled = true;
        addBtn.textContent = '⏳ Создание...';

        const res = await createNote({
            subject,
            text,
            deadline: deadline || null,
            scope: 'group',
            group_name: group
        }, profile.id);

        addBtn.disabled = false;
        addBtn.textContent = 'Добавить задачу';

        if (res.success) {
            textInput.value = '';
            subjectInput.value = '';
            
            if (datePickerWrapper && datePickerWrapper.updateDate) {
                datePickerWrapper.updateDate(getTodayDateString());
            }
            
            loadNotes();
        } else {
            alert('Ошибка: ' + (res.error?.message || 'не удалось создать'));
        }
    });

    textInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') addBtn.click();
    });

    // Запускаем загрузку со скелетоном
    loadNotes();
}