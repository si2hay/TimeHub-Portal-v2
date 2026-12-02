/**
 * @file src/pages/auth/auth.swipe.js
 * @description Логика свайпов для переключения между входом и регистрацией.
 */
export function initAuthSwipe(authContainer, authTrack, isMobile, onSwitchRegister, onSwitchLogin, getIsRegisterMode) {
    let startX = 0, currentX = 0, isDragging = false, hasDragged = false;

    const onDragStart = (e) => {
        if (e.target.closest('input') || e.target.closest('.custom-select-wrapper') || e.target.closest('button')) return;
        
        isDragging = true;
        hasDragged = false;
        startX = e.type.includes('mouse') ? e.clientX : e.touches[0].clientX;
        currentX = startX;
        
        authTrack.style.transition = 'none';
        authContainer.classList.add('is-swiping');
    };

    const onDragMove = (e) => {
        if (!isDragging) return;
        currentX = e.type.includes('mouse') ? e.clientX : e.touches[0].clientX;
        const diff = currentX - startX;

        if (Math.abs(diff) > 10) hasDragged = true;

        if (isMobile) {
            const basePercent = getIsRegisterMode() ? -50 : 0;
            const offsetPercent = (diff / window.innerWidth) * 100;
            authTrack.style.transform = `translateX(${basePercent + offsetPercent}%)`;
        } else {
            const overlay = document.getElementById('auth-overlay');
            const baseTransform = getIsRegisterMode() ? -100 : 0;
            const offsetPx = diff * 0.2;
            overlay.style.transform = `translateX(calc(${baseTransform}% + ${offsetPx}px))`;
        }
    };

    const onDragEnd = () => {
        if (!isDragging) return;
        isDragging = false;
        
        const diff = currentX - startX;
        authTrack.style.transition = '';
        authContainer.classList.remove('is-swiping');
        authTrack.style.transform = '';
        document.getElementById('auth-overlay').style.transform = '';

        if (diff < -50 && !getIsRegisterMode()) onSwitchRegister();
        else if (diff > 50 && getIsRegisterMode()) onSwitchLogin();

        if (hasDragged) {
            const preventClick = (ev) => {
                ev.stopPropagation();
                ev.preventDefault();
                document.removeEventListener('click', preventClick, true);
            };
            document.addEventListener('click', preventClick, true);
            setTimeout(() => document.removeEventListener('click', preventClick, true), 100);
        }
    };

    authContainer.addEventListener('mousedown', onDragStart);
    window.addEventListener('mousemove', onDragMove);
    window.addEventListener('mouseup', onDragEnd);
    authContainer.addEventListener('touchstart', onDragStart, { passive: true });
    window.addEventListener('touchmove', onDragMove, { passive: true });
    window.addEventListener('touchend', onDragEnd);
}
