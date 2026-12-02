/**
 * @file src/ui/datepicker/datepicker.template.js
 * @description HTML-шаблон для кастомного календаря.
 */

export function getDatepickerHTML(allowClear) {
    return `
        <div class="datepicker-capsule">
            <span class="date-text"></span>
            <span class="calendar-icon">📅</span>
        </div>
        <div class="datepicker-dropdown">
            <div class="dp-header">
                <button class="dp-nav-btn prev">◀</button>
                <span class="dp-month-year"></span>
                <button class="dp-nav-btn next">▶</button>
            </div>
            ${allowClear ? `<div class="dp-clear-btn">✖ Очистить дату</div>` : ''}
            <div class="dp-weekdays">
                <span>Пн</span><span>Вт</span><span>Ср</span><span>Чт</span><span>Пт</span><span>Сб</span><span>Вс</span>
            </div>
            <div class="dp-days"></div>
        </div>
    `;
}
