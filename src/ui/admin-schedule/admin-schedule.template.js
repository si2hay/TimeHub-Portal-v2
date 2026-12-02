/**
 * @file src/ui/admin-schedule/admin-schedule.template.js
 * @description Шаблон для редактирования расписания.
 */
import { ALL_SUBJECTS, ALL_TEACHERS, ALL_ROOMS } from '../../constants/dictionary.js';

export function getScheduleEditorHTML() {
    return `
        <datalist id="dl-subjects">${ALL_SUBJECTS.map(s => `<option value="${s}">`).join('')}</datalist>
        <datalist id="dl-teachers">${ALL_TEACHERS.map(t => `<option value="${t}">`).join('')}</datalist>
        <datalist id="dl-rooms">${ALL_ROOMS.map(r => `<option value="${r}">`).join('')}</datalist>

        <div class="editor-controls">
            <div id="schedule-group-container"></div>
            <div id="schedule-week-container"></div>
            <div id="schedule-day-container"></div>
            <button id="btn-load-schedule" class="btn btn-primary">Загрузить</button>
        </div>

        <div id="schedule-edit-list" class="schedule-edit-list">
            <div class="admin-placeholder">Выбери группу, неделю и день, затем нажми "Загрузить"</div>
        </div>

        <button id="btn-save-schedule" class="btn btn-success btn-full" style="display:none; margin-top: 20px;">💾 Сохранить изменения</button>
    `;
}
