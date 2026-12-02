/**
 * @file src/ui/notes-widget.ui.js
 * @description Виджет заметок и ближайших дедлайнов.
 */
import { getWidgetSkeleton, getWidgetHTML } from './notes-widget/notes-widget.template.js';
import { renderUpcomingSection } from './notes-widget/notes-widget.upcoming.js';
import { renderFreeNotesSection, createFreeNoteItem } from './notes-widget/notes-widget.free.js';

export const renderNotesWidgetSkeleton = getWidgetSkeleton;

export function renderNotesWidget(store) {
    const container = document.createElement('div');
    container.className = 'notes-widget glass-panel';
    container.id = 'notes-widget';
    container.innerHTML = getWidgetHTML();

    const upcomingSection = container.querySelector('.upcoming-section');
    const freeSection = container.querySelector('.free-section');

    const seenUpcomingIds = new Set();
    const seenFreeIds = new Set();

    const updateSections = () => {
        renderUpcomingSection(store, upcomingSection, seenUpcomingIds);
        renderFreeNotesSection(store, freeSection, seenFreeIds);
    };

    const input = container.querySelector('#new-note-input');
    const btn = container.querySelector('#btn-add-note');

    const handleAdd = async () => {
        const text = input.value.trim();
        if (!text) return;

        btn.disabled = true;
        const res = await store.createPersonal({ subject: null, text });
        btn.disabled = false;

        if (res.success) {
            input.value = '';
            
            let list = freeSection.querySelector('.free-notes-list');
            if (!list) {
                list = document.createElement('div');
                list.className = 'free-notes-list';
                freeSection.appendChild(list);
            }
            
            seenFreeIds.add(res.note.id);
            const newItem = createFreeNoteItem(res.note, true, store, () => {
                document.dispatchEvent(new CustomEvent('notes-updated'));
            });
            list.appendChild(newItem);
            
            const emptyMsg = freeSection.querySelector('.notes-empty-container');
            if (emptyMsg) emptyMsg.classList.remove('is-visible');
            
            setTimeout(() => newItem.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 100);
            
            document.dispatchEvent(new CustomEvent('notes-updated'));
        } else {
            alert('Ошибка: ' + (res.error?.message || 'не удалось добавить'));
        }
    };

    btn.addEventListener('click', handleAdd);
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') handleAdd(); });

    updateSections();

    const updateListener = () => {
        renderUpcomingSection(store, upcomingSection, seenUpcomingIds);
        const currentFreeCount = freeSection.querySelectorAll('.free-note-item').length;
        const storeCount = store.getFreeNotes().length;
        if (currentFreeCount !== storeCount) {
            renderFreeNotesSection(store, freeSection, seenFreeIds);
        }
    };
    document.addEventListener('notes-updated', updateListener);

    return container;
}
