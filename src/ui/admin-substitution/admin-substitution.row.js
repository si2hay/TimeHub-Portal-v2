/**
 * @file src/ui/admin-substitution/admin-substitution.row.js
 * @description Строка редактирования замены.
 */
import { DICTIONARY } from '../../constants/dictionary.js';
import { escapeHTML } from '../../features/sanitize.utils.js';
import { setupTimeInput } from '../utils/time-input.ui.js';

export function createSubRow(lesson, index, lessons, baseLessons, onChange, renderList) {
    const row = document.createElement('div');
    row.className = 'sub-edit-row';
    
    row.innerHTML = `
        <input type="number" class="admin-input pair-input" value="${escapeHTML(lesson.pair_num)}" min="1" max="7" title="Измени номер для сдвига">
        <input type="text" class="admin-input sub-subject" list="dl-sub-subjects" value="${escapeHTML(lesson.subject || '')}" placeholder="Предмет">
        <input type="text" class="admin-input sub-room" list="dl-sub-rooms" value="${escapeHTML(lesson.room || '')}" placeholder="Кабинет">
        <input type="text" class="admin-input sub-teacher" list="dl-sub-teachers" value="${escapeHTML(lesson.teacher || '')}" placeholder="Преподаватель">
        <input type="text" class="admin-input sub-time-start" value="${escapeHTML(lesson.custom_start || '')}" title="Свое время (начало)">
        <input type="text" class="admin-input sub-time-end" value="${escapeHTML(lesson.custom_end || '')}" title="Свое время (конец)">
        <button class="btn btn-danger btn-icon btn-del-sub" title="Удалить/Отменить">✖</button>
    `;

    const timeStart = row.querySelector('.sub-time-start');
    const timeEnd = row.querySelector('.sub-time-end');
    setupTimeInput(timeStart, timeEnd);
    setupTimeInput(timeEnd);

    const checkChanges = () => {
        const b = baseLessons.find(x => Number(x.pair_num) === Number(lesson.pair_num));
        
        const s1 = String(lesson.subject || '').trim(), s2 = String(b?.subject || '').trim();
        const r1 = String(lesson.room || '').trim(), r2 = String(b?.room || '').trim();
        const t1 = String(lesson.teacher || '').trim(), t2 = String(b?.teacher || '').trim();
        const cs1 = String(lesson.custom_start || '').trim(), cs2 = String(b?.custom_start || '').trim();
        const ce1 = String(lesson.custom_end || '').trim(), ce2 = String(b?.custom_end || '').trim();

        let changed = false;
        if (!b) { changed = (s1 !== "" || r1 !== "" || t1 !== "" || cs1 !== "" || ce1 !== ""); } 
        else { changed = (s1 !== s2 || r1 !== r2 || t1 !== t2 || cs1 !== cs2 || ce1 !== ce2); }
        
        lesson.is_changed = changed;
        row.classList.toggle('is-changed', changed);
        onChange();
    };

    row.querySelector('.sub-subject').addEventListener('input', (e) => { lesson.subject = e.target.value; checkChanges(); });
    row.querySelector('.sub-room').addEventListener('input', (e) => { lesson.room = e.target.value; checkChanges(); });
    row.querySelector('.sub-teacher').addEventListener('input', (e) => { lesson.teacher = e.target.value; checkChanges(); });
    timeStart.addEventListener('input', (e) => { lesson.custom_start = e.target.value; checkChanges(); });
    timeEnd.addEventListener('input', (e) => { lesson.custom_end = e.target.value; checkChanges(); });

    row.querySelector('.pair-input').addEventListener('change', (e) => {
        const newNum = parseInt(e.target.value), oldNum = lesson.pair_num;
        if (isNaN(newNum) || newNum < 1 || newNum > 7 || newNum === oldNum) { e.target.value = oldNum; return; }
        lessons.splice(index, 1);
        lessons.forEach(l => {
            if (newNum > oldNum) { if (l.pair_num >= newNum) l.pair_num++; }
            else { if (l.pair_num >= newNum && l.pair_num < oldNum) l.pair_num++; }
        });
        lesson.pair_num = newNum; lessons.push(lesson);
        onChange(); renderList(lessons, baseLessons, onChange);
    });

    row.querySelector('.sub-subject').addEventListener('change', (e) => {
        const val = e.target.value, roomInput = row.querySelector('.sub-room'), teacherInput = row.querySelector('.sub-teacher');
        if (DICTIONARY[val]) {
            if (!roomInput.value && DICTIONARY[val].rooms.length > 0) {
                roomInput.value = DICTIONARY[val].rooms[0]; lesson.room = roomInput.value;
                roomInput.classList.add('autofilled'); setTimeout(() => roomInput.classList.remove('autofilled'), 1000);
            }
            if (!teacherInput.value && DICTIONARY[val].teachers.length > 0) {
                teacherInput.value = DICTIONARY[val].teachers[0]; lesson.teacher = teacherInput.value;
                teacherInput.classList.add('autofilled'); setTimeout(() => teacherInput.classList.remove('autofilled'), 1000);
            }
            checkChanges();
        }
    });

    row.querySelector('.btn-del-sub').addEventListener('click', () => {
        lessons.splice(index, 1); onChange(); renderList(lessons, baseLessons, onChange);
    });

    checkChanges();
    return row;
}
