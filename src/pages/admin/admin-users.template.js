/**
 * @file src/pages/admin/admin-users.template.js
 * @description Шаблоны для вкладки "Пользователи".
 */

export function getUsersSkeletonHTML() {
    const cardSkeleton = `
        <div class="user-admin-card">
            <div class="user-admin-info">
                <div class="skeleton-block" style="width: 40px; height: 40px; border-radius: 50%; flex-shrink: 0;"></div>
                <div style="display: flex; flex-direction: column; gap: 8px; flex: 1;">
                    <div class="skeleton-block" style="width: 60%; max-width: 220px; height: 16px;"></div>
                    <div class="skeleton-block" style="width: 40%; max-width: 120px; height: 12px;"></div>
                </div>
            </div>
            <div class="user-admin-controls">
                <div class="skeleton-block" style="width: 160px; height: 42px; border-radius: 6px;"></div>
                <div class="skeleton-block" style="width: 160px; height: 42px; border-radius: 6px;"></div>
            </div>
        </div>
    `;
    return `
        <div class="admin-header-title" style="margin-bottom: 20px;">
            <h2 style="margin-bottom: 10px; display: flex; align-items: center; gap: 8px;">
                Пользователи
                <span class="skeleton-block" style="display: inline-block; width: 34px; height: 20px; border-radius: 4px;"></span>
            </h2>
            <div class="skeleton-block" style="max-width: 400px; height: 42px; margin-bottom: 20px; border-radius: 8px;"></div>
        </div>
        <div class="users-list">
            ${cardSkeleton.repeat(5)}
        </div>
    `;
}

export function getUsersMainHTML(count) {
    return `
        <div class="admin-header-title" style="margin-bottom: 20px;">
            <h2 style="margin-bottom: 10px;">Пользователи <span style="color: var(--text-muted); font-size: 16px;">(${count})</span></h2>
            <input type="text" id="user-search" class="admin-input" placeholder="🔍 Умный поиск по email..." style="max-width: 400px; margin-bottom: 20px;">
        </div>
        <div id="users-list-container" class="users-list"></div>
    `;
}
