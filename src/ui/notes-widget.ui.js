/**
 * @file src/ui/notes-widget.ui.js
 * @description Виджет заметок и ближайших дедлайнов.
 * Анимация "по дуге" применяется ТОЛЬКО к новым элементам,
 * чтобы при добавлении задачи не прыгал весь список.
 */
import { escapeHTML } from '../features/sanitize.utils.js';
import { getUnfinishedTasks } from '../features/notes.logic.js';
import { createDeadlineEditor } from './notes-utils.ui.js';

/**
 * Скелетон для виджета заметок (если данные еще грузятся).
 */
export function renderNotesWidgetSkeleton() {
    const container = document.createElement('div');
    container.className = 'notes-widget glass-panel';
    container.innerHTML = `
        <div class="notes-header">
            <h3>Заметки</h3>
        </div>
        <div class="notes-body-wrapper">
            <div class="notes-section-title" style="width: 100px; height: 14px; background: rgba(255,255,255,0.05); border-radius: 4px; margin-bottom: 12px;" class="skeleton-block"></div>
            <div class="skeleton-block" style="width: 100%; height: 40px; margin-bottom: 8px; border-radius: 6px;"></div>
            <div class="skeleton-block" style="width: 100%; height: 40px; border-radius: 6px;"></div>
        </div>
    `;
    const title = container.querySelector('.notes-section-title');
    if (title) title.classList.add('skeleton-block');
    
    return container;
}

export function renderNotesWidget(store) {
    const container = document.createElement('div');
    container.className = 'notes-widget glass-panel';
    container.id = 'notes-widget';

    const bodyWrapper = document.createElement('div');
    bodyWrapper.className = 'notes-body-wrapper';
    
    const upcomingSection = document.createElement('div');
    upcomingSection.className = 'notes-section upcoming-section';
    
    const freeSection = document.createElement('div');
    freeSection.className = 'notes-section free-section';

    const footer = document.createElement('div');
    footer.className = 'notes-footer';
    footer.innerHTML = `
        <input type="text" class="task-input" id="new-note-input" placeholder="+ Новая заметка..." maxlength="200">
        <button class="task-add-btn" id="btn-add-note">Добавить</button>
    `;

    container.innerHTML = `
        <div class="notes-header">
            <h3>Заметки</h3>
        </div>
    `;
    
    bodyWrapper.appendChild(upcomingSection);
    bodyWrapper.appendChild(freeSection);
    container.appendChild(bodyWrapper);
    container.appendChild(footer);

    // Множества уже показанных ID — чтобы НЕ анимировать их повторно
    const seenUpcomingIds = new Set();
    const seenFreeIds = new Set();

    const renderUpcoming = () => {
        const tasks = store.getAllTasks();
        const isDone = (n) => store.isDone(n);
        
        // Берем ВСЕ незавершенные задачи
        const unfinishedTasks = getUnfinishedTasks(tasks, isDone);

        // Чистим множество от тех, кого больше нет (удалены или выполнены)
        const currentIds = new Set(unfinishedTasks.map(t => t.id));
        for (const id of seenUpcomingIds) {
            if (!currentIds.has(id)) seenUpcomingIds.delete(id);
        }

        if (unfinishedTasks.length === 0) {
            upcomingSection.style.display = 'none';
            return;
        }
        upcomingSection.style.display = 'block';

        upcomingSection.innerHTML = `
            <div class="notes-section-title">📝 Задачи по предметам</div>
            <div class="upcoming-list"></div>
        `;

        const list = upcomingSection.querySelector('.upcoming-list');
        
        unfinishedTasks.forEach(t => {
            const isNew = !seenUpcomingIds.has(t.id);
            const item = document.createElement('div');
            item.className = 'upcoming-item' + (isNew ? ' animate-in' : '');
            
            // Показываем бейдж группы, если задача групповая
            const groupBadge = t.scope === 'group' ? `<span class="task-group-badge">👥 Группа</span>` : '';

            item.innerHTML = `
                <div class="upcoming-subject">${escapeHTML(t.subject)} ${groupBadge}</div>
                <div class="upcoming-text">${escapeHTML(t.text)}</div>
                <div class="task-deadline-slot"></div>
            `;
            const deadlineSlot = item.querySelector('.task-deadline-slot');
            deadlineSlot.appendChild(createDeadlineEditor(t, store, () => {
                document.dispatchEvent(new CustomEvent('notes-updated'));
            }));
            list.appendChild(item);

            seenUpcomingIds.add(t.id);
        });
    };

    const createFreeNoteItem = (note, animate = false) => {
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
                document.dispatchEvent(new CustomEvent('notes-updated'));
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
                    seenFreeIds.delete(note.id);
                    checkEmptyFreeNotes();
                    document.dispatchEvent(new CustomEvent('notes-updated'));
                }, 250);
            } else {
                item.classList.remove('removing');
            }
        });

        return item;
    };

    const checkEmptyFreeNotes = () => {
        const list = freeSection.querySelector('.free-notes-list');
        const emptyMsg = freeSection.querySelector('.notes-empty-container');
        
        if (list && list.querySelectorAll('.free-note-item').length === 0) {
            if (list) list.remove();
            if (emptyMsg) emptyMsg.classList.add('is-visible');
        } else {
            if (emptyMsg) emptyMsg.classList.remove('is-visible');
        }
    };

    const renderFreeNotes = () => {
        freeSection.innerHTML = `
            <div class="notes-section-title">📝 Мои заметки</div>
            <div class="notes-empty-container">
                <div class="notes-empty">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="margin-bottom: 10px; opacity: 0.5;">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                        <polyline points="14 2 14 8 20 8"></polyline>
                        <line x1="16" y1="13" x2="8" y2="13"></line>
                        <line x1="16" y1="17" x2="8" y2="17"></line>
                    </svg>
                    <div>Пусто. Запиши что-нибудь!</div>
                </div>
            </div>
        `;
        const freeNotes = store.getFreeNotes().sort((a, b) => (b.created_at || '').localeCompare(a.created_at || ''));
        
        // Чистим seen-множество
        const currentIds = new Set(freeNotes.map(n => n.id));
        for (const id of seenFreeIds) {
            if (!currentIds.has(id)) seenFreeIds.delete(id);
        }

        if (freeNotes.length === 0) {
            checkEmptyFreeNotes();
            return;
        }

        const list = document.createElement('div');
        list.className = 'free-notes-list';
        freeNotes.forEach(note => {
            const isNew = !seenFreeIds.has(note.id);
            list.appendChild(createFreeNoteItem(note, isNew));
            seenFreeIds.add(note.id);
        });
        freeSection.appendChild(list);
        checkEmptyFreeNotes();
    };

    const input = footer.querySelector('#new-note-input');
    const btn = footer.querySelector('#btn-add-note');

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
            
            // Помечаем как "уже видели", чтобы renderFreeNotes не анимировал его повторно
            seenFreeIds.add(res.note.id);
            const newItem = createFreeNoteItem(res.note, true);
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

    renderUpcoming();
    renderFreeNotes();

    const updateListener = () => {
        renderUpcoming();
        const currentFreeCount = freeSection.querySelectorAll('.free-note-item').length;
        const storeCount = store.getFreeNotes().length;
        if (currentFreeCount !== storeCount) {
            renderFreeNotes();
        }
    };
    document.addEventListener('notes-updated', updateListener);

    return container;
}