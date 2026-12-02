/**
 * @file src/ui/offcanvas/offcanvas.groups.js
 * @description Аккордеоны (справочник) внутри off-canvas.
 */
import { renderCalculator } from './calculator.ui.js';
import { loadConsults, applyConsultsToContainer, showConsultsSkeleton } from './consults.ui.js';

export function initGroups(offcanvas) {
    offcanvas.querySelector('#calc-container').appendChild(renderCalculator());

    const refGroups = offcanvas.querySelectorAll('.settings-group');
    refGroups.forEach(group => {
        const header = group.querySelector('.settings-header');
        header.addEventListener('click', () => {
            const isActive = group.classList.contains('active');
            const isOpening = !isActive;

            refGroups.forEach(g => { if (g !== group) g.classList.remove('active'); });
            group.classList.toggle('active');

            if (group.id === 'ref-group-consults' && isOpening) {
                const container = group.querySelector('#consults-container');
                if (!container) return;

                const skeletonTimer = setTimeout(() => {
                    showConsultsSkeleton(container);
                }, 150);

                loadConsults().then(data => {
                    clearTimeout(skeletonTimer);
                    applyConsultsToContainer(container, data);
                }).catch(() => {
                    clearTimeout(skeletonTimer);
                    if (container.isConnected) container.innerHTML = '<div class="admin-placeholder">Не удалось загрузить консультации</div>';
                });
            }
        });
    });
}
