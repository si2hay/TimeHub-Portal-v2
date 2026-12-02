/**
 * @file src/pages/app/app.header.js
 * @description Shapka i Kalendarl.
 */
import { getDateForDayAndWeek, getDayNameRus, formatDateRus } from '../../features/date.logic.js';
import { createHeader } from '../../ui/header.ui.js';

export function initHeader(ctx) {
    const getHeaderDateString = () => {
        const realStr = `${getDayNameRus(ctx.realDay)}, ${formatDateRus(ctx.realDateStr)}`;
        const targetDate = getDateForDayAndWeek(ctx.selectedDay, ctx.weekOffset);
        const targetStr = `${getDayNameRus(ctx.selectedDay)}, ${formatDateRus(targetDate)}`;
        return `Segodnya: ${realStr}<br><span style="font-size: 10px; opacity: 0.7; font-weight: normal;">Vybran: ${targetStr}</span>`;
    };

    ctx.updateHeaderAndCalendar = () => {
        const textEl = document.querySelector('.header-date-wrapper .date-text');
        if (textEl) textEl.innerHTML = getHeaderDateString();
        
        const dpWrapper = document.querySelector('.custom-datepicker-wrapper');
        if (dpWrapper && dpWrapper.updateDate) {
            const newDate = getDateForDayAndWeek(ctx.selectedDay, ctx.weekOffset);
            dpWrapper.updateDate(newDate);
        }
    };

    const handleDateChange = (dateStr) => {
        const selectedDate = new Date(dateStr);
        const todayDate = new Date(ctx.realDateStr);
        
        const currentDayOfWeek = todayDate.getDay() === 0 ? 7 : todayDate.getDay();
        const targetDayOfWeek = selectedDate.getDay() === 0 ? 7 : selectedDate.getDay();
        
        const mondayCurrent = new Date(todayDate);
        mondayCurrent.setDate(todayDate.getDate() - (currentDayOfWeek - 1));
        
        const mondayTarget = new Date(selectedDate);
        mondayTarget.setDate(selectedDate.getDate() - (targetDayOfWeek - 1));
        
        const diffDays = Math.round((mondayTarget - mondayCurrent) / (1000 * 60 * 60 * 24));
        ctx.weekOffset = Math.round(diffDays / 7);
        
        ctx.selectedDay = (targetDayOfWeek > 5) ? 1 : targetDayOfWeek;
        
        ctx.updateHeaderAndCalendar();
        ctx.loadWeekData(true);
    };

    const initialTargetDate = getDateForDayAndWeek(ctx.selectedDay, ctx.weekOffset);
    const header = createHeader(getHeaderDateString(), initialTargetDate, ctx.profile, handleDateChange, ctx.isStreakUpdated, ctx.notesStore);
    document.getElementById('header-container').appendChild(header);
    ctx.updateHeaderAndCalendar();
}
