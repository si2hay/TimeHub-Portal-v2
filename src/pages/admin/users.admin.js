/**
 * @file src/pages/admin/users.admin.js
 * @description Логика вкладки "Пользователи" в админке.
 */
import { getAllUsers } from '../../api/users.api.js';
import { smartSearch } from '../../features/search.logic.js';
import { getUsersSkeletonHTML, getUsersMainHTML } from './admin-users.template.js';
import { createUserCard } from './admin-users.card.js';

const roleWeights = { 'admin': 1, 'sap': 2, 'starosta': 3, 'student': 4 };

export async function initUsersTab(contentArea) {
    contentArea.innerHTML = getUsersSkeletonHTML();
    const users = await getAllUsers();

    if (users.length === 0) {
        contentArea.innerHTML = '<div class="admin-placeholder">Пользователей пока нет.</div>';
        return;
    }

    contentArea.innerHTML = getUsersMainHTML(users.length);

    const listContainer = document.getElementById('users-list-container');
    const searchInput = document.getElementById('user-search');

    const renderList = (searchQuery = '') => {
        const filteredUsers = smartSearch(users, searchQuery, u => u.email || '');
        filteredUsers.sort((a, b) => (roleWeights[a.role] || 99) - (roleWeights[b.role] || 99));

        if (filteredUsers.length === 0) {
            listContainer.innerHTML = '<div class="admin-placeholder">Никого не найдено.</div>';
            return;
        }

        listContainer.innerHTML = '';
        filteredUsers.forEach(u => {
            listContainer.appendChild(createUserCard(u, () => renderList(searchInput.value)));
        });
    };

    searchInput.addEventListener('input', (e) => renderList(e.target.value));
    renderList();
}
