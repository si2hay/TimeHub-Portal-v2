/**
 * @file src/ui/admin-substitution/admin-substitution.template.js
 * @description Шаблон для редактирования замен.
 */
import { ALL_SUBJECTS, ALL_TEACHERS, ALL_ROOMS } from '../../constants/dictionary.js';

export function getSubstitutionEditorHTML() {
    return `
        <datalist id="dl-sub-subjects">${ALL_SUBJECTS.map(s => `<option value="${s}">`).join('')}</datalist>
        <datalist id="dl-sub-teachers">${ALL_TEACHERS.map(t => `<option value="${t}">`).join('')}</datalist>
        <datalist id="dl-sub-rooms">${ALL_ROOMS.map(r => `<option value="${r}">`).join('')}</datalist>

        <div class="editor-controls">
            <div id="sub-date-container"></div>
            <div id="sub-group-container"></div>
            <button id="btn-load-subs" class="btn btn-primary">Загрузить расписание</button>
        </div>
        
        <div id="subs-edit-list" class="schedule-edit-list">
            <div class="admin-placeholder">Выбери дату и группу, затем нажми "Загрузить"</div>
        </div>
        
        <button id="btn-save-subs" class="btn btn-success btn-full" style="display:none; margin-top: 20px;">💾 Сохранить замены</button>
    `;
}
