/**
 * @file src/ui/notes-widget/notes-widget.free.js
 * @description Рендер блока свободных заметок.
 */
import { escapeHTML } from '../../features/sanitize.utils.js';
import { getEmptyFreeNotesHTML } from './notes-widget.template.js';

export function createFreeNoteItem(note, animate, store, onUpdate) {
    const item = document.createElement('div');
    item.className = 'free-note-item';
    if (animate) item.classList.add('animate-in');
    item.dataset.id = note.id;

    item.innerHTML = `
        <div class="task-text" contenteditable="true" spellcheck="false">${escapeHTML(note.text)}</div>
        <button class="task-del-btn" title="Удалить">✖</button>
    `;

    const textEl = item.querySelector('.task-text');
    textEl.addEventListener('blur', async () => {
        const newText = textEl.textContent.trim();
        if (newText === note.text) return;
        if (!newText) { textEl.textContent = note.text; return; }

        const res = await store.update(note.id, { text: newText });
        if (res.success) {
            note.text = newText;
            onUpdate();
        } else {
            textEl.textContent = note.text;
        }
    });
    textEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); textEl.blur(); }
    });

    item.querySelector('.task-del-btn').addEventListener('click', async () => {
        item.classList.add('removing');
        const res = await store.remove(note.id);
        if (res.success) {
            setTimeout(() => {
                item.remove();
                onUpdate();
            }, 250);
        } else {
            item.classList.remove('removing');
        }
    });

    return item;
}

export function renderFreeNotesSection(store, container, seenFreeIds) {
    container.innerHTML = `
        <div class="notes-section-title">📝 Мои заметки</div>
        ${getEmptyFreeNotesHTML()}
    `;
    const freeNotes = store.getFreeNotes().sort((a, b) => (b.created_at || '').localeCompare(a.created_at || ''));
    
    const currentIds = new Set(freeNotes.map(n => n.id));
    for (const id of seenFreeIds) {
        if (!currentIds.has(id)) seenFreeIds.delete(id);
    }

    const checkEmpty = () => {
        const list = container.querySelector('.free-notes-list');
        const emptyMsg = container.querySelector('.notes-empty-container');
        
        if (list && list.querySelectorAll('.free-note-item').length === 0) {
            if (list) list.remove();
            if (emptyMsg) emptyMsg.classList.add('is-visible');
        } else {
            if (emptyMsg) emptyMsg.classList.remove('is-visible');
        }
    };

    if (freeNotes.length === 0) {
        checkEmpty();
        return;
    }

    const list = document.createElement('div');
    list.className = 'free-notes-list';
    freeNotes.forEach(note => {
        const isNew = !seenFreeIds.has(note.id);
        list.appendChild(createFreeNoteItem(note, isNew, store, () => {
            document.dispatchEvent(new CustomEvent('notes-updated'));
        }));
        seenFreeIds.add(note.id);
    });
    container.appendChild(list);
    checkEmpty();
}
