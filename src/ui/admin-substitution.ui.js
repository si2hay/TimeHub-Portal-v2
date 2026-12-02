/**
 * @file src/ui/admin-substitution.ui.js
 * @description Отрисовка интерфейса редактирования замен.
 */
import { GROUPS } from '../constants/groups.js';
import { createSearchableSelect } from './custom-select.ui.js';
import { createDatepicker } from './custom-datepicker.ui.js';
import { getDateForDayAndWeek } from '../features/date.logic.js';
import { getSmartViewState } from '../features/smart-view.logic.js';
import { getSubstitutionEditorHTML } from './admin-substitution/admin-substitution.template.js';
import { createSubRow } from './admin-substitution/admin-substitution.row.js';

export function renderSubstitutionEditor(profile) {
    const container = document.createElement('div');
    container.className = 'admin-editor';
    container.innerHTML = getSubstitutionEditorHTML();

    const availableGroups = (profile?.role === 'starosta' && profile?.group_name) ? [profile.group_name] : GROUPS;
    const smart = getSmartViewState(profile?.group_name);
    const defaultDate = getDateForDayAndWeek(smart.day, smart.offset);

    const lastGroup = localStorage.getItem('admin_last_group');
    let defaultGroup = availableGroups[0];
    if (profile?.role === 'starosta' && profile?.group_name) {
        defaultGroup = profile.group_name;
    } else if (lastGroup && availableGroups.includes(lastGroup)) {
        defaultGroup = lastGroup;
    } else if (profile?.group_name && availableGroups.includes(profile.group_name)) {
        defaultGroup = profile.group_name;
    }

    const dateContainer = container.querySelector('#sub-date-container');
    dateContainer.appendChild(createDatepicker(defaultDate));

    const groupContainer = container.querySelector('#sub-group-container');
    groupContainer.appendChild(createSearchableSelect(
        availableGroups, defaultGroup, 'Группа', 'sub-group',
        (val) => { if (profile?.role !== 'starosta') localStorage.setItem('admin_last_group', val); }
    ));

    return container;
}

export function renderSubList(lessons, baseLessons, onChange) {
    const list = document.getElementById('subs-edit-list');
    
    if (lessons.length === 0) {
        list.innerHTML = '<div class="admin-placeholder">На этот день в базе нет пар. Нажми кнопку ниже, чтобы добавить.</div>';
    } else {
        list.innerHTML = '';
        const header = document.createElement('div');
        header.className = 'sub-list-header';
        header.innerHTML = `<div>№</div><div>Предмет (очисти для отмены)</div><div>Кабинет</div><div>Преподаватель</div><div>Начало</div><div>Конец</div><div></div>`;
        list.appendChild(header);

        lessons.sort((a, b) => a.pair_num - b.pair_num);

        lessons.forEach((lesson, index) => {
            list.appendChild(createSubRow(lesson, index, lessons, baseLessons, onChange, renderSubList));
        });
    }

    const addBtn = document.createElement('button');
    addBtn.className = 'btn btn-dashed';
    addBtn.style.marginTop = '10px';
    addBtn.textContent = '+ Добавить новую пару';
    addBtn.onclick = () => {
        let nextNum = 1;
        if (lessons.length > 0) nextNum = Math.max(...lessons.map(l => l.pair_num)) + 1;
        lessons.push({ pair_num: nextNum, subject: '', room: '', teacher: '', custom_start: '', custom_end: '', is_changed: true });
        renderSubList(lessons, baseLessons, onChange);
        onChange();
    };
    list.appendChild(addBtn);
}
