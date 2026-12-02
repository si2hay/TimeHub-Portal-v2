/**
 * @file src/ui/admin-schedule/admin-schedule.row.js
 * @description Строка редактирования пары расписания.
 */
import { DICTIONARY } from '../../constants/dictionary.js';
import { escapeHTML } from '../../features/sanitize.utils.js';
import { setupTimeInput } from '../utils/time-input.ui.js';

export function createScheduleRow(lesson, index, lessons, onChange, renderList) {
    const row = document.createElement('div');
    row.className = 'sub-edit-row';
    
    row.innerHTML = `
        <input type="number" class="admin-input pair-input" value="${escapeHTML(lesson.pair_num)}" min="1" max="7" title="Измени номер для сдвига">
        <input type="text" class="admin-input sub-subject" list="dl-subjects" value="${escapeHTML(lesson.subject || '')}" placeholder="Предмет">
        <input type="text" class="admin-input sub-room" list="dl-rooms" value="${escapeHTML(lesson.room || '')}" placeholder="Кабинет">
        <input type="text" class="admin-input sub-teacher" list="dl-teachers" value="${escapeHTML(lesson.teacher || '')}" placeholder="Преподаватель">
        <input type="text" class="admin-input sub-time-start" value="${escapeHTML(lesson.custom_start || '')}" title="Свое время (начало)">
        <input type="text" class="admin-input sub-time-end" value="${escapeHTML(lesson.custom_end || '')}" title="Свое время (конец)">
        <button class="btn btn-danger btn-icon btn-del-sub" title="Удалить">✖</button>
    `;

    const timeStart = row.querySelector('.sub-time-start');
    const timeEnd = row.querySelector('.sub-time-end');
    setupTimeInput(timeStart, timeEnd);
    setupTimeInput(timeEnd);

    row.querySelector('.sub-subject').addEventListener('input', (e) => { lesson.subject = e.target.value; onChange(); });
    row.querySelector('.sub-room').addEventListener('input', (e) => { lesson.room = e.target.value; onChange(); });
    row.querySelector('.sub-teacher').addEventListener('input', (e) => { lesson.teacher = e.target.value; onChange(); });
    timeStart.addEventListener('input', (e) => { lesson.custom_start = e.target.value; onChange(); });
    timeEnd.addEventListener('input', (e) => { lesson.custom_end = e.target.value; onChange(); });
    
    row.querySelector('.pair-input').addEventListener('change', (e) => {
        const newNum = parseInt(e.target.value);
        const oldNum = lesson.pair_num;
        if (isNaN(newNum) || newNum < 1 || newNum > 7 || newNum === oldNum) { e.target.value = oldNum; return; }
        lessons.splice(index, 1);
        lessons.forEach(l => {
            if (newNum > oldNum) { if (l.pair_num >= newNum) l.pair_num++; }
            else { if (l.pair_num >= newNum && l.pair_num < oldNum) l.pair_num++; }
        });
        lesson.pair_num = newNum;
        lessons.push(lesson);
        onChange();
        renderList(lessons, onChange);
    });

    row.querySelector('.sub-subject').addEventListener('change', (e) => {
        const val = e.target.value;
        const roomInput = row.querySelector('.sub-room');
        const teacherInput = row.querySelector('.sub-teacher');
        if (DICTIONARY[val]) {
            if (!roomInput.value && DICTIONARY[val].rooms.length > 0) {
                roomInput.value = DICTIONARY[val].rooms[0]; lesson.room = roomInput.value;
                roomInput.classList.add('autofilled'); setTimeout(() => roomInput.classList.remove('autofilled'), 1000);
            }
            if (!teacherInput.value && DICTIONARY[val].teachers.length > 0) {
                teacherInput.value = DICTIONARY[val].teachers[0]; lesson.teacher = teacherInput.value;
                teacherInput.classList.add('autofilled'); setTimeout(() => teacherInput.classList.remove('autofilled'), 1000);
            }
            onChange();
        }
    });

    row.querySelector('.btn-del-sub').addEventListener('click', () => {
        lessons.splice(index, 1); onChange(); renderList(lessons, onChange);
    });

    return row;
}
