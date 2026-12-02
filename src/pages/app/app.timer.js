/**
 * @file src/pages/app/app.timer.js
 * @description Taymer i logika blizhayshey pary.
 */
import { getNow, getDateForDayAndWeek, getWeekByOffset, getDayNameRusAccusative, getDayShortRus } from '../../features/date.logic.js';
import { getBellsForGroup } from '../../features/bells.logic.js';
import { getTimerState } from '../../features/timer.logic.js';
import { getSmartViewState } from '../../features/smart-view.logic.js';
import { renderTimer, updateTimerUI } from '../../ui/timer.ui.js';

function formatBigTimeLeft(mins) {
    if (mins < 0) return "00:00";
    const d = Math.floor(mins / (24 * 60));
    const h = Math.floor((mins % (24 * 60)) / 60);
    const m = mins % 60;
    
    if (d > 0) return `${d} д ${h} ч ${m} мин`;
    if (h > 0) return `${h} ч ${m} мин`;
    return `${m} мин`;
}

export function initTimer(ctx) {
    ctx.updateTimer = () => {
        const currentNow = getNow();
        const bells = getBellsForGroup(ctx.userGroup);
        const currentMins = currentNow.getHours() * 60 + currentNow.getMinutes();

        const todayDate = new Date(ctx.realDateStr);
        todayDate.setHours(0, 0, 0, 0);
        const targetDate = new Date(getDateForDayAndWeek(ctx.selectedDay, ctx.weekOffset));
        targetDate.setHours(0, 0, 0, 0);
        const diffDays = Math.round((targetDate - todayDate) / (1000 * 60 * 60 * 24));

        if (diffDays < 0) {
            updateTimerUI({ status: 'empty', text: 'V etot den pary uzhe proshli', progress: 0 });
            return;
        }

        if (diffDays === 0 && ctx.currentLessons.length > 0) {
            const state = getTimerState(currentNow, ctx.currentLessons, bells);
            updateTimerUI(state);
            return;
        }

        let searchDay = ctx.selectedDay;
        let searchWeekOffset = ctx.weekOffset;
        let foundLesson = null;
        let foundStartStr = null;

        for (let i = 0; i < 14; i++) {
            if (i > 0) {
                searchDay++;
                if (searchDay > 5) { searchDay = 1; searchWeekOffset++; }
            }

            const w = getWeekByOffset(searchWeekOffset);
            const lessons = ctx.scheduleStore.get(w, searchDay) || [];
            
            if (i === 0 && diffDays === 0 && lessons.length === 0) continue;

            if (lessons.length > 0) {
                foundLesson = lessons[0];
                const bell = bells.find(b => b.pair === foundLesson.pair_num);
                foundStartStr = foundLesson.custom_start || (bell ? bell.start : '08:30');
                break;
            }
        }

        if (!foundLesson) {
            updateTimerUI({ status: 'empty', text: 'Par na blizhayshie dni net', progress: 0 });
            return;
        }

        const [h, m] = foundStartStr.split(':').map(Number);
        const targetMins = h * 60 + m;
        
        const currentDateObj = new Date(ctx.realDateStr);
        currentDateObj.setHours(0,0,0,0);
        const foundDateObj = new Date(getDateForDayAndWeek(searchDay, searchWeekOffset));
        foundDateObj.setHours(0,0,0,0);
        const finalDiffDays = Math.round((foundDateObj - currentDateObj) / (1000 * 60 * 60 * 24));

        const minsLeft = (finalDiffDays * 24 * 60) + targetMins - currentMins;

        let dayLabel = 'Segodnya';
        if (finalDiffDays === 1) dayLabel = 'Zavtra';
        else if (finalDiffDays === 2) dayLabel = 'Poslezavtra';
        else if (finalDiffDays > 2) dayLabel = getDayNameRusAccusative(searchDay);

        updateTimerUI({
            status: 'waiting',
            text: `Do pary ${dayLabel} v ${foundStartStr}:`,
            subject: foundLesson.subject,
            room: foundLesson.room,
            timeLeft: formatBigTimeLeft(minsLeft),
            progress: 0
        });
    };

    let timerIntervalId = null;
    const startTimer = () => {
        if (timerIntervalId) return;
        timerIntervalId = setInterval(ctx.updateTimer, 1000);
    };
    const stopTimer = () => {
        if (timerIntervalId) {
            clearInterval(timerIntervalId);
            timerIntervalId = null;
        }
    };
    const onVisibilityChange = () => {
        if (document.hidden) {
            stopTimer();
        } else {
            ctx.updateTimer();
            startTimer();
        }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    startTimer();

    if (!document.getElementById('timer-widget')) {
        document.getElementById('timer-container').appendChild(renderTimer(getDayShortRus(ctx.selectedDay)));
    }

    document.getElementById('btn-today')?.addEventListener('click', (e) => {
        e.stopPropagation();
        const smartView = getSmartViewState(ctx.userGroup);
        ctx.weekOffset = smartView.offset;
        ctx.selectedDay = smartView.day;
        ctx.updateHeaderAndCalendar();
        ctx.loadWeekData(true);
    });
}
