/**
 * @file src/ui/admin-schedule.ui.js
 * @description UI-компонент для редактирования расписания.
 */
import { GROUPS } from '../constants/groups.js';
import { createSearchableSelect } from './custom-select.ui.js';
import { getCurrentWeek, getCurrentDay } from '../features/date.logic.js';
import { getScheduleEditorHTML } from './admin-schedule/admin-schedule.template.js';
import { createScheduleRow } from './admin-schedule/admin-schedule.row.js';

export function renderScheduleEditor(profile) {
    const container = document.createElement('div');
    container.className = 'admin-editor';
    container.innerHTML = getScheduleEditorHTML();

    const weeks = ['1 неделя', '2 неделя'];
    const days = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница'];
    const availableGroups = (profile?.role === 'starosta' && profile?.group_name) ? [profile.group_name] : GROUPS;

    const currentWeek = getCurrentWeek();
    const weekDisplay = `${currentWeek} неделя`;
    const rawDay = getCurrentDay();
    const currentDayIdx = rawDay > 5 ? 0 : rawDay - 1;
    const dayDisplay = days[currentDayIdx];

    const lastGroup = localStorage.getItem('admin_last_group');
    let defaultGroup = availableGroups[0];
    if (profile?.role === 'starosta' && profile?.group_name) {
        defaultGroup = profile.group_name;
    } else if (lastGroup && availableGroups.includes(lastGroup)) {
        defaultGroup = lastGroup;
    } else if (profile?.group_name && availableGroups.includes(profile.group_name)) {
        defaultGroup = profile.group_name;
    }

    const groupContainer = container.querySelector('#schedule-group-container');
    groupContainer.appendChild(createSearchableSelect(
        availableGroups, defaultGroup, 'Группа', 'edit-group',
        (val) => { if (profile?.role !== 'starosta') localStorage.setItem('admin_last_group', val); }
    ));

    const weekContainer = container.querySelector('#schedule-week-container');
    weekContainer.appendChild(createSearchableSelect(weeks, weekDisplay, 'Неделя', 'edit-week'));

    const dayContainer = container.querySelector('#schedule-day-container');
    dayContainer.appendChild(createSearchableSelect(days, dayDisplay, 'День', 'edit-day'));

    return container;
}

export function renderLessonsList(lessons, onChange) {
    const listContainer = document.getElementById('schedule-edit-list');
    
    if (lessons.length === 0) {
        listContainer.innerHTML = '<div class="admin-placeholder">На этот день пар нет. Нажми кнопку ниже, чтобы добавить.</div>';
    } else {
        listContainer.innerHTML = '';
        lessons.sort((a, b) => a.pair_num - b.pair_num);

        const header = document.createElement('div');
        header.className = 'sub-list-header';
        header.innerHTML = `<div>№</div><div>Предмет</div><div>Кабинет</div><div>Преподаватель</div><div>Начало</div><div>Конец</div><div></div>`;
        listContainer.appendChild(header);

        lessons.forEach((lesson, index) => {
            listContainer.appendChild(createScheduleRow(lesson, index, lessons, onChange, renderLessonsList));
        });
    }

    const addBtn = document.createElement('button');
    addBtn.className = 'btn btn-dashed';
    addBtn.style.marginTop = '10px';
    addBtn.textContent = '+ Добавить пару';
    addBtn.onclick = () => {
        let nextNum = 1;
        if (lessons.length > 0) nextNum = Math.max(...lessons.map(l => l.pair_num)) + 1;
        lessons.push({ pair_num: nextNum, subject: '', room: '', teacher: '', custom_start: '', custom_end: '' });
        onChange();
        renderLessonsList(lessons, onChange);
    };
    listContainer.appendChild(addBtn);
}
