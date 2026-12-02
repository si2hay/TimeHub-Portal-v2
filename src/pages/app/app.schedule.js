/**
 * @file src/pages/app/app.schedule.js
 * @description Расписание и точки.
 */
import { getWeekByOffset, getDayShortRus } from '../../features/date.logic.js';
import { renderSchedule, renderSkeleton } from '../../ui/schedule.ui.js';

export function initSchedule(ctx) {
    ctx.contentEl = document.getElementById('schedule-content');
    ctx.viewport = document.getElementById('schedule-viewport');
    ctx.dotsContainer = document.getElementById('schedule-dots');
    ctx.weekLabelEl = document.getElementById('week-label');

    ctx.updateDotsActive = () => {
        ctx.dotsContainer.querySelectorAll('.schedule-dot').forEach(dot => {
            if (Number(dot.dataset.day) === ctx.selectedDay) {
                dot.classList.add('active');
            } else {
                dot.classList.remove('active');
            }
        });
    };

    ctx.updateContent = (direction = 0) => {
        const w = getWeekByOffset(ctx.weekOffset);
        const dataCenter = ctx.scheduleStore.get(w, ctx.selectedDay) || [];

        const startHeight = ctx.contentEl.offsetHeight;
        
        ctx.contentEl.innerHTML = '';
        const newContent = renderSchedule(dataCenter, ctx.userGroup, ctx.notesStore, []);
        
        if (direction > 0) newContent.classList.add('enter-from-right');
        if (direction < 0) newContent.classList.add('enter-from-left');
        
        ctx.contentEl.appendChild(newContent);

        ctx.currentLessons = dataCenter;
        ctx.updateTimer();
        ctx.updateDotsActive();

        const hintEl = document.querySelector('.timer-btn-hint');
        if (hintEl) hintEl.textContent = getDayShortRus(ctx.selectedDay);

        const endHeight = ctx.contentEl.offsetHeight;
        ctx.contentEl.style.height = `${startHeight}px`;
        ctx.contentEl.style.overflow = 'hidden';
        void ctx.contentEl.offsetHeight;
        ctx.contentEl.style.transition = 'height 0.3s cubic-bezier(0.16, 1, 0.3, 1)';
        ctx.contentEl.style.height = `${endHeight}px`;

        setTimeout(() => {
            ctx.contentEl.style.height = '';
            ctx.contentEl.style.transition = '';
            ctx.contentEl.style.overflow = '';
        }, 300);
    };

    ctx.loadWeekData = async (animateDown = false) => {
        const currentWeekNum = getWeekByOffset(ctx.weekOffset);
        if (ctx.weekLabelEl) ctx.weekLabelEl.textContent = `${currentWeekNum} неделя`;

        if (ctx.scheduleStore.hasWeek(currentWeekNum)) {
            if (animateDown) {
                ctx.viewport.classList.remove('anim-slide-down');
                void ctx.viewport.offsetWidth;
                ctx.viewport.classList.add('anim-slide-down');
            }
            ctx.updateContent(0);
            return;
        }

        const skeletonTimer = setTimeout(() => {
            ctx.contentEl.innerHTML = '';
            ctx.contentEl.appendChild(renderSkeleton());
        }, 200);

        await ctx.scheduleStore.loadWeek(currentWeekNum, ctx.weekOffset);
        clearTimeout(skeletonTimer);

        if (animateDown) {
            ctx.viewport.classList.remove('anim-slide-down');
            void ctx.viewport.offsetWidth;
            ctx.viewport.classList.add('anim-slide-down');
        }
        ctx.updateContent(0);
    };

    // Инициализация точек
    ctx.dotsContainer.innerHTML = '';
    for (let i = 1; i <= 5; i++) {
        const dot = document.createElement('div');
        dot.className = 'schedule-dot';
        dot.dataset.day = i;
        dot.addEventListener('click', () => ctx.jumpToDay(i));
        ctx.dotsContainer.appendChild(dot);
    }

    document.getElementById('btn-prev-week').addEventListener('click', () => {
        ctx.weekOffset -= 1;
        ctx.updateHeaderAndCalendar();
        ctx.loadWeekData(true); 
    });
    
    document.getElementById('btn-next-week').addEventListener('click', () => {
        ctx.weekOffset += 1;
        ctx.updateHeaderAndCalendar();
        ctx.loadWeekData(true); 
    });
}