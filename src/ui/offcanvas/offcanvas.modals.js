/**
 * @file src/ui/offcanvas/offcanvas.modals.js
 * @description Модальные окна off-canvas (расписание, заметки).
 */
import { escapeHTML } from '../../features/sanitize.utils.js';
import { renderFullScheduleSkeleton, loadFullScheduleData, renderFullScheduleContent } from './full-schedule.ui.js';
import { renderAllNotesModal } from './all-notes.ui.js';

export function showModal(title, contentHTML) {
    let modal = document.getElementById('global-modal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'global-modal';
        modal.className = 'global-modal';
        document.body.appendChild(modal);
        
        modal.addEventListener('click', (e) => {
            if (e.target === modal) modal.classList.remove('active');
        });
    }
    modal.innerHTML = `
        <div class="global-modal-content glass-panel">
            <div class="modal-header">
                <h3>${escapeHTML(title)}</h3>
                <button class="icon-btn" onclick="document.getElementById('global-modal').classList.remove('active')">✖</button>
            </div>
            <div class="modal-body"></div>
        </div>
    `;
    if (contentHTML) {
        modal.querySelector('.modal-body').innerHTML = contentHTML;
    }
    modal.classList.add('active');
    return modal.querySelector('.modal-body');
}

export async function openFullSchedule(userGroup) {
    const modalBody = showModal('Расписание на 2 недели');
    modalBody.appendChild(renderFullScheduleSkeleton());

    try {
        const weeksData = await loadFullScheduleData(userGroup);
        modalBody.innerHTML = '';
        modalBody.appendChild(renderFullScheduleContent(userGroup, weeksData));
    } catch (err) {
        modalBody.innerHTML = '<div style="color: #ef4444; text-align: center;">Ошибка загрузки расписания.</div>';
    }
}

export function openAllNotes(notesStore) {
    if (!notesStore) return;
    const modalBody = showModal('Все заметки и задачи');
    const allNotesContent = renderAllNotesModal(notesStore);
    modalBody.appendChild(allNotesContent);
    
    const closeBtn = document.querySelector('#global-modal .modal-header button');
    const cleanup = () => {
        if (allNotesContent.cleanup) allNotesContent.cleanup();
        closeBtn.removeEventListener('click', cleanup);
        document.getElementById('global-modal').removeEventListener('click', onOverlayClick);
    };
    const onOverlayClick = (e) => {
        if (e.target === document.getElementById('global-modal')) cleanup();
    };
    closeBtn.addEventListener('click', cleanup);
    document.getElementById('global-modal').addEventListener('click', onOverlayClick);
}
