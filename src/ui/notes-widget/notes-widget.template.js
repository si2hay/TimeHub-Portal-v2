/**
 * @file src/ui/notes-widget/notes-widget.template.js
 * @description Шаблоны и скелетоны для виджета заметок.
 */

export function getWidgetSkeleton() {
    const container = document.createElement('div');
    container.className = 'notes-widget glass-panel';
    container.innerHTML = `
        <div class="notes-header">
            <h3>Заметки</h3>
        </div>
        <div class="notes-body-wrapper">
            <div class="notes-section-title skeleton-block" style="width: 100px; height: 14px; margin-bottom: 12px; border-radius: 4px;"></div>
            <div class="skeleton-block" style="width: 100%; height: 40px; margin-bottom: 8px; border-radius: 6px;"></div>
            <div class="skeleton-block" style="width: 100%; height: 40px; border-radius: 6px;"></div>
        </div>
    `;
    return container;
}

export function getEmptyFreeNotesHTML() {
    return `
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
}

export function getWidgetHTML() {
    return `
        <div class="notes-header">
            <h3>Заметки</h3>
        </div>
        <div class="notes-body-wrapper">
            <div class="notes-section upcoming-section"></div>
            <div class="notes-section free-section"></div>
        </div>
        <div class="notes-footer">
            <input type="text" class="task-input" id="new-note-input" placeholder="+ Новая заметка..." maxlength="200">
            <button class="task-add-btn" id="btn-add-note">Добавить</button>
        </div>
    `;
}
