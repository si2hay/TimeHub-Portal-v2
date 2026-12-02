/**
 * @file src/pages/app/app.layout.js
 * @description Initsializatsiya karkasa stranitsy i vidgeta zametok.
 */
import { renderAppLayout } from '../../ui/app-layout.ui.js';
import { renderNotesWidget } from '../../ui/notes-widget.ui.js';
import { formatDateRus } from '../../features/date.logic.js';

export function initLayout(ctx) {
    renderAppLayout(ctx.realWeek, formatDateRus(ctx.realDateStr));

    const notesWidget = renderNotesWidget(ctx.notesStore);
    
    const placeNotesWidget = () => {
        const pcSlot = document.getElementById('notes-widget-pc-slot');
        const mobileSlot = document.getElementById('notes-widget-mobile-slot');
        
        if (window.innerWidth >= 900) {
            if (notesWidget.parentElement !== pcSlot) pcSlot.appendChild(notesWidget);
        } else {
            if (notesWidget.parentElement !== mobileSlot) mobileSlot.appendChild(notesWidget);
        }
    };
    
    window.addEventListener('resize', placeNotesWidget);
    placeNotesWidget();
}
