/**
 * @file src/ui/admin-notes.ui.js
 * @description UI для создания групповых задач в админке.
 * ФИКС: Приоритет выбора группы теперь: LocalStorage -> Группа профиля -> Первая в списке.
 */
import { GROUPS } from '../constants/groups.js';
import { ALL_SUBJECTS } from '../constants/dictionary.js';
import { createSearchableSelect } from './custom-select.ui.js';
import { createDatepicker } from './custom-datepicker.ui.js';
import { getTodayDateString } from '../features/date.logic.js';
import { escapeHTML } from '../features/sanitize.utils.js';

export function renderNotesEditor(profile) {
    const container = document.createElement('div');
    container.className = 'admin-editor admin-notes-editor';

    const isStarosta = profile?.role === 'starosta';
    const availableGroups = isStarosta ? [profile.group_name] : GROUPS;

    // ФИКС: Сначала проверяем LocalStorage, потом группу пользователя, потом самую первую
    const lastGroup = localStorage.getItem('admin_last_group');
    let defaultGroup = availableGroups[0];

    if (isStarosta && profile?.group_name) {
        defaultGroup = profile.group_name;
    } else if (lastGroup && availableGroups.includes(lastGroup)) {
        defaultGroup = lastGroup;
    } else if (profile?.group_name && availableGroups.includes(profile.group_name)) {
        defaultGroup = profile.group_name;
    }

    container.innerHTML = `
        <datalist id="dl-notes-subjects">
            ${ALL_SUBJECTS.map(s => `<option value="${s}">`).join('')}
        </datalist>

        <div class="admin-notes-form glass-panel">
            <div class="form-header">
                <h3>Создать задачу для группы</h3>
                <p>Студенты увидят её в карточке соответствующего предмета.</p>
            </div>
            
            <div class="form-grid">
                <div class="form-group">
                    <label>Группа</label>
                    <div id="admin-notes-group"></div>
                </div>
                <div class="form-group">
                    <label>Дедлайн (необязательно)</label>
                    <div id="admin-notes-date"></div>
                </div>
            </div>

            <div class="form-grid">
                <div class="form-group">
                    <label>Предмет</label>
                    <input type="text" id="admin-notes-subject" class="admin-input" list="dl-notes-subjects" placeholder="Начни вводить..." autocomplete="off">
                </div>
                <div class="form-group">
                    <label>Задача</label>
                    <input type="text" id="admin-notes-text" class="admin-input" placeholder="Что нужно сделать?" maxlength="200" autocomplete="off">
                </div>
            </div>

            <button id="btn-add-group-note" class="btn btn-success btn-full" style="margin-top: 15px;">
                ➕ Добавить задачу
            </button>
        </div>

        <div class="admin-notes-list-container">
            <h3>Существующие задачи</h3>
            <div id="admin-notes-list" class="admin-notes-list">
                <div class="admin-placeholder">Загрузка...</div>
            </div>
        </div>
    `;

    const groupContainer = container.querySelector('#admin-notes-group');
    const groupSelect = createSearchableSelect(
        availableGroups, defaultGroup, 'Группа', 'admin-note-group',
        (val) => {
            if (!isStarosta) {
                localStorage.setItem('admin_last_group', val);
            }
        }
    );
    groupContainer.appendChild(groupSelect);
    if (isStarosta) {
        groupSelect.querySelector('.custom-capsule').style.pointerEvents = 'none';
        groupSelect.querySelector('.custom-capsule').style.opacity = '0.7';
    }

    const dateContainer = container.querySelector('#admin-notes-date');
    const datePicker = createDatepicker(getTodayDateString(), null, 'admin-note-date-hidden');
    dateContainer.appendChild(datePicker);

    return container;
}

/**
 * Рендерит скелетоны для списка задач в админке.
 */
export function renderAdminNotesSkeleton() {
    const list = document.getElementById('admin-notes-list');
    if (!list) return;
    
    list.innerHTML = Array(3).fill(0).map(() => `
        <div class="admin-note-item skeleton-card" style="pointer-events: none; border-color: rgba(255,255,255,0.05);">
            <div class="admin-note-content">
                <div class="admin-note-top">
                    <div class="skeleton-block" style="width: 120px; height: 18px;"></div>
                    <div class="skeleton-block" style="width: 60px; height: 16px;"></div>
                </div>
                <div class="skeleton-block" style="width: 80%; height: 16px; margin-top: 8px;"></div>
                <div class="skeleton-block" style="width: 100px; height: 14px; margin-top: 8px;"></div>
            </div>
        </div>
    `).join('');
}

export function renderAdminNotesList(notes, onDelete) {
    const list = document.getElementById('admin-notes-list');
    
    if (!notes || notes.length === 0) {
        list.innerHTML = '<div class="admin-placeholder">Групповых задач пока нет. Создай первую выше! ☝️</div>';
        return;
    }

    list.innerHTML = '';
    
    const sorted = [...notes].sort((a, b) => (b.created_at || '').localeCompare(a.created_at || ''));

    sorted.forEach(note => {
        const item = document.createElement('div');
        item.className = 'admin-note-item animate-in';
        
        const deadlineStr = note.deadline ? `📅 ${note.deadline}` : 'Без дедлайна';

        item.innerHTML = `
            <div class="admin-note-content">
                <div class="admin-note-top">
                    <span class="admin-note-subject">${escapeHTML(note.subject)}</span>
                    <span class="admin-note-group-badge">${escapeHTML(note.group_name)}</span>
                </div>
                <div class="admin-note-text">${escapeHTML(note.text)}</div>
                <div class="admin-note-meta">
                    <span>${deadlineStr}</span>
                </div>
            </div>
            <button class="btn btn-danger btn-del-note" title="Удалить">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"></path></svg>
            </button>
        `;

        item.querySelector('.btn-del-note').addEventListener('click', () => onDelete(note.id, item));
        list.appendChild(item);
    });
}