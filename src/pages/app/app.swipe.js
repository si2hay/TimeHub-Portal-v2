/**
 * @file src/pages/app/app.swipe.js
 * @description Svaypy dlya pereklyucheniya dney.
 */
export function initSwipe(ctx) {
    const getPrevDay = (d) => d === 1 ? 5 : d - 1;
    const getNextDay = (d) => d === 5 ? 1 : d + 1;

    let isAnimating = false;
    let hasDragged = false; 
    let startX = 0, startY = 0, currentX = 0, currentY = 0, isDragging = false;
    const threshold = 60;

    ctx.jumpToDay = (day) => {
        if (day === ctx.selectedDay || isAnimating) return;
        const dir = day > ctx.selectedDay ? 1 : -1;
        ctx.commitSwipe(day, dir);
    };

    ctx.commitSwipe = (newDay, direction = 0) => {
        if (isAnimating) return;
        isAnimating = true;
        ctx.contentEl.classList.add('is-animating');

        const outX = direction > 0 ? -60 : (direction < 0 ? 60 : 0);
        ctx.contentEl.style.transition = 'transform 0.15s ease-in';
        ctx.contentEl.style.transform = `translateX(${outX}px) scale(0.95)`;

        setTimeout(() => {
            ctx.contentEl.style.transition = 'none';
            ctx.contentEl.style.transform = '';
            ctx.selectedDay = newDay;
            
            ctx.updateHeaderAndCalendar();
            ctx.updateContent(direction);
            isAnimating = false;
            setTimeout(() => ctx.contentEl.classList.remove('is-animating'), 50);
        }, 100);
    };

    const onDragStart = (e) => {
        if (isAnimating) return;
        if (e.target.closest('.lesson-tasks-container') || e.target.closest('.custom-datepicker-wrapper')) return; 

        isDragging = true;
        hasDragged = false;
        document.body.classList.remove('is-swiping');
        ctx.contentEl.classList.add('is-animating');
        if (e.type.includes('mouse')) {
            startX = e.clientX; startY = e.clientY;
        } else {
            startX = e.touches[0].clientX; startY = e.touches[0].clientY;
        }
        currentX = startX; currentY = startY;
    };

    const onDragMove = (e) => {
        if (!isDragging || isAnimating) return;
        
        if (e.type.includes('mouse')) {
            currentX = e.clientX; currentY = e.clientY;
        } else {
            currentX = e.touches[0].clientX; currentY = e.touches[0].clientY;
        }

        const diffX = currentX - startX;
        const diffY = currentY - startY;
        
        if (Math.abs(diffX) > 10 || Math.abs(diffY) > 10) {
            hasDragged = true;
            document.body.classList.add('is-swiping');
        }
        
        if (Math.abs(diffX) > Math.abs(diffY) && e.cancelable) {
            e.preventDefault();
        }

        const translateX = diffX * 0.4;
        ctx.contentEl.style.transform = `translateX(${translateX}px) scale(1)`; 
    };

    const onDragEnd = () => {
        if (!isDragging) return;
        isDragging = false;
        const diff = currentX - startX;

        if (diff > threshold) {
            ctx.commitSwipe(getPrevDay(ctx.selectedDay), -1);
        } else if (diff < -threshold) {
            ctx.commitSwipe(getNextDay(ctx.selectedDay), 1);
        } else {
            ctx.contentEl.style.transition = 'transform 0.3s cubic-bezier(0.16, 1, 0.3, 1)';
            ctx.contentEl.style.transform = '';
            setTimeout(() => {
                ctx.contentEl.style.transition = '';
                ctx.contentEl.classList.remove('is-animating');
            }, 300);
        }

        if (hasDragged) {
            setTimeout(() => document.body.classList.remove('is-swiping'), 100);
        }
    };

    ctx.viewport.addEventListener('mousedown', onDragStart);
    window.addEventListener('mousemove', onDragMove);
    window.addEventListener('mouseup', onDragEnd);

    ctx.viewport.addEventListener('touchstart', onDragStart, { passive: true });
    ctx.viewport.addEventListener('touchmove', onDragMove, { passive: false });
    window.addEventListener('touchend', onDragEnd);
}
