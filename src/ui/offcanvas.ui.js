/**
 * @file src/ui/offcanvas.ui.js
 * @description Главный дирижер off-canvas меню.
 */
import { getOffcanvasHTML } from './offcanvas/offcanvas.template.js';
import { setupOffcanvasCore } from './offcanvas/offcanvas.core.js';
import { initGroups } from './offcanvas/offcanvas.groups.js';
import { openFullSchedule, openAllNotes } from './offcanvas/offcanvas.modals.js';
import { setupSwipeToClose } from './offcanvas/swipe.ui.js';
import { setupHoldLogout } from './offcanvas/logout.ui.js';
import { renderSettingsView } from './offcanvas-settings.ui.js';

export function createOffcanvas(profile, notesStore) {
    const overlay = document.createElement('div');
    overlay.className = 'offcanvas-overlay';
    overlay.id = 'offcanvas-overlay';

    const offcanvas = document.createElement('div');
    offcanvas.className = 'offcanvas';
    offcanvas.id = 'offcanvas-menu';
    offcanvas.innerHTML = getOffcanvasHTML(profile);

    document.body.appendChild(overlay);
    document.body.appendChild(offcanvas);

    const { open, close } = setupOffcanvasCore(offcanvas, overlay);

    initGroups(offcanvas);

    offcanvas.querySelector('#btn-full-schedule').addEventListener('click', () => {
        openFullSchedule(profile?.group_name || '26 АТП-2Бо');
    });

    offcanvas.querySelector('#btn-all-notes').addEventListener('click', () => {
        openAllNotes(notesStore);
    });

    setupSwipeToClose(offcanvas, overlay, close);
    setupHoldLogout(offcanvas.querySelector('#btn-sidebar-logout'), import.meta.env.BASE_URL);

    overlay.addEventListener('click', close);
    offcanvas.querySelector('#btn-close-sidebar').addEventListener('click', close);

    renderSettingsView(offcanvas.querySelector('#settings-view-content'), profile);

    return { element: offcanvas, open, close };
}
