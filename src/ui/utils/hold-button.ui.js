/**
 * @file src/ui/utils/hold-button.ui.js
 * @description Универсальная логика для кнопок с удержанием (жидкая анимация).
 * Используется в настройках, админке и кнопке выхода.
 */

export function setupHoldButton(btn, onComplete, duration = 3000) {
    if (!btn) return;
    const originalText = btn.textContent;
    let timer = null;
    let isHolding = false;

    // Передаем время удержания в CSS, чтобы анимация и таймер работали синхронно
    btn.style.setProperty('--hold-duration', `${duration}ms`);

    const start = (e) => {
        if (e.type === 'mousedown' && e.button !== 0) return;
        e.preventDefault();
        if (isHolding) return;
        
        isHolding = true;

        // Сбрасываем анимацию в ноль (форсируем reflow)
        btn.classList.remove('is-holding');
        void btn.offsetWidth; // Магический пинок для браузера

        // Запускаем всё заново
        btn.classList.add('is-holding');
        btn.textContent = 'Удерживайте...';
        
        timer = setTimeout(() => {
            isHolding = false;
            btn.classList.remove('is-holding');
            btn.textContent = originalText;
            onComplete();
            
            // Легкая вибрация в Telegram при успехе (если поддерживается)
            if (window.Telegram?.WebApp?.HapticFeedback) {
                window.Telegram.WebApp.HapticFeedback.notificationOccurred('success');
            }
        }, duration);
    };

    const cancel = () => {
        if (!isHolding) return;
        isHolding = false;
        
        if (timer) {
            clearTimeout(timer);
            timer = null;
        }
        
        btn.classList.remove('is-holding');
        btn.textContent = originalText;
    };

    btn.addEventListener('mousedown', start);
    btn.addEventListener('mouseup', cancel);
    btn.addEventListener('mouseleave', cancel);
    btn.addEventListener('touchstart', start, { passive: false });
    btn.addEventListener('touchend', cancel);
    btn.addEventListener('touchcancel', cancel);
    btn.addEventListener('contextmenu', (e) => e.preventDefault());
}