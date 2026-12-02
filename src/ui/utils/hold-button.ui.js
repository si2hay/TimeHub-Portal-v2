/**
 * @file src/ui/utils/hold-button.ui.js
 * @description Универсальная логика для кнопок с удержанием (жидкая анимация).
 */
export function setupHoldButton(btn, onComplete, duration = 3000) {
    if (!btn) return;
    const originalText = btn.textContent;
    
    // Создаем структуру для жидкости
    btn.innerHTML = `
        <div class="btn-liquid-bg">
            <div class="liquid-fill"></div>
            <div class="liquid-wave wave-1"></div>
            <div class="liquid-wave wave-2"></div>
        </div>
        <span class="btn-text">${originalText}</span>
    `;
    const textEl = btn.querySelector('.btn-text');
    
    let progress = 0; 
    let isHolding = false;
    let isDraining = false;
    let lastTime = 0;

    btn.style.setProperty('--hold-duration', `${duration}ms`);

    const updateUI = () => {
        btn.style.setProperty('--hold-progress', progress.toFixed(3));
        
        if (progress > 0.01 && progress < 1) {
            textEl.textContent = `Удерживайте... ${Math.round(progress * 100)}%`;
            btn.classList.add('has-progress');
        } else if (progress === 0) {
            textEl.textContent = originalText;
            btn.classList.remove('has-progress');
        }
    };

    const loop = (time) => {
        if (!lastTime) lastTime = time;
        const delta = time - lastTime;
        lastTime = time;

        if (isHolding) {
            progress += delta / duration;
            if (progress >= 1) {
                progress = 1;
                updateUI();
                completeAction();
                return;
            }
        } else if (isDraining) {
            progress -= delta / 400; 
            if (progress <= 0) {
                progress = 0;
                stopDraining();
                updateUI();
                return;
            }
        }

        updateUI();
        if (isHolding || isDraining) {
            requestAnimationFrame(loop);
        }
    };

    const startDraining = () => {
        isDraining = true;
        btn.classList.remove('is-holding');
        btn.classList.add('is-draining');
        lastTime = 0;
        requestAnimationFrame(loop);
    };

    const stopDraining = () => {
        isDraining = false;
        btn.classList.remove('is-draining');
        textEl.textContent = originalText;
    };

    const start = (e) => {
        if (e.type === 'mousedown' && e.button !== 0) return;
        e.preventDefault();
        if (isHolding) return;
        
        if (isDraining) {
            isDraining = false;
            btn.classList.remove('is-draining');
        }

        isHolding = true;
        lastTime = 0;
        btn.classList.add('is-holding');
        
        requestAnimationFrame(loop);
    };

    const cancel = () => {
        if (!isHolding) return;
        isHolding = false;
        startDraining();
    };

    const completeAction = () => {
        isHolding = false;
        isDraining = false;
        btn.classList.remove('is-holding');
        btn.classList.add('is-completed');
        textEl.textContent = 'Готово!';
        
        if (window.Telegram?.WebApp?.HapticFeedback) {
            window.Telegram.WebApp.HapticFeedback.notificationOccurred('success');
        }

        progress = 1;
        updateUI();

        setTimeout(() => {
            progress = 0;
            updateUI();
            btn.classList.remove('is-completed');
            onComplete();
        }, 400);
    };

    btn.addEventListener('mousedown', start);
    btn.addEventListener('mouseup', cancel);
    btn.addEventListener('mouseleave', cancel);
    btn.addEventListener('touchstart', start, { passive: false });
    btn.addEventListener('touchend', cancel);
    btn.addEventListener('touchcancel', cancel);
    btn.addEventListener('contextmenu', (e) => e.preventDefault());
}
