/**
 * @file src/ui/offcanvas/offcanvas.core.js
 * @description Ядро off-canvas: открытие, закрытие, история, настройки.
 */
import { preloadConsults } from './consults.ui.js';

export function setupOffcanvasCore(offcanvas, overlay) {
    const tg = window.Telegram?.WebApp;
    const viewSettings = offcanvas.querySelector('#view-settings');

    const closeVisuals = () => {
        offcanvas.classList.remove('open');
        overlay.classList.remove('open');
        offcanvas.style.transform = '';
        overlay.style.opacity = '';
        offcanvas.style.userSelect = '';
        if (tg) tg.BackButton.hide();
    };

    const open = () => {
        offcanvas.classList.add('open');
        overlay.classList.add('open');
        viewSettings.classList.remove('active');
        history.pushState({ menuOpen: true }, '');
        if (tg) {
            tg.BackButton.show();
            tg.BackButton.onClick(() => history.back());
        }
        preloadConsults();
    };

    const close = () => {
        if (history.state?.menuOpen) history.back();
        else closeVisuals();
    };

    window.addEventListener('popstate', () => {
        if (offcanvas.classList.contains('open')) {
            if (viewSettings.classList.contains('active')) {
                viewSettings.classList.remove('active');
            } else {
                closeVisuals();
            }
        }
    });

    offcanvas.querySelector('#btn-open-settings').addEventListener('click', () => {
        viewSettings.classList.add('active');
        history.pushState({ settingsOpen: true }, '');
    });

    offcanvas.querySelector('#btn-back-to-main').addEventListener('click', () => {
        history.back();
    });

    return { open, close, closeVisuals };
}
