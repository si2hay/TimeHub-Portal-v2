/**
 * @file src/ui/datepicker/datepicker.calendar.js
 * @description Отрисовка сетки дней и недель в календаре.
 */
import { getWeekForDate } from '../../features/date.logic.js';
import { getLocalDateStr } from './datepicker.utils.js';

export function renderCalendarGrid(uiDiv, currentDate, hiddenInput, onSelect) {
    const monthYearText = uiDiv.querySelector('.dp-month-year');
    const daysContainer = uiDiv.querySelector('.dp-days');
    
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    const months = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
    monthYearText.textContent = `${months[month]} ${year}`;

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    
    let startDayOfWeek = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1; 
    
    let daysHTML = '';
    for (let i = 0; i < startDayOfWeek; i++) {
        daysHTML += `<div class="dp-day empty"></div>`;
    }

    const todayStr = getLocalDateStr(new Date());

    for (let i = 1; i <= lastDay.getDate(); i++) {
        const dateObj = new Date(year, month, i);
        const dateStr = getLocalDateStr(dateObj);
        
        const dayOfWeek = dateObj.getDay();
        const isWeekend = (dayOfWeek === 0 || dayOfWeek === 6);

        const isSelected = hiddenInput.value === dateStr;
        const isToday = todayStr === dateStr;
        
        const weekNum = getWeekForDate(dateStr);
        
        let classes = 'dp-day';
        if (isSelected) classes += ' selected';
        if (isToday) classes += ' today';
        if (isWeekend) classes += ' disabled';
        
        daysHTML += `
            <div class="${classes}" data-date="${dateStr}" ${isWeekend ? '' : `data-clickable="true"`}>
                ${i}
                <span class="dp-week-num">${weekNum} нед.</span>
            </div>
        `;
    }
    daysContainer.innerHTML = daysHTML;

    daysContainer.querySelectorAll('.dp-day[data-clickable="true"]').forEach(el => {
        el.addEventListener('click', (e) => {
            e.stopPropagation(); 
            const target = e.target.closest('.dp-day');
            onSelect(target.dataset.date);
        });
    });
}
