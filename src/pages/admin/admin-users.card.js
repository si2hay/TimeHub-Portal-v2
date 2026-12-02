/**
 * @file src/pages/admin/admin-users.card.js
 * @description Создание карточки пользователя.
 */
import { escapeHTML } from '../../features/sanitize.utils.js';
import { GROUPS } from '../../constants/groups.js';
import { createSearchableSelect } from '../../ui/custom-select.ui.js';
import { updateUserProfile } from '../../api/users.api.js';

const ROLES = ['Студент', 'Староста', 'SAP', 'Админ'];
const roleMap = { 'Студент': 'student', 'Староста': 'starosta', 'SAP': 'sap', 'Админ': 'admin' };

export function createUserCard(u, onRoleChange) {
    const email = u.email || 'Нет почты';
    const initial = email.charAt(0).toUpperCase();

    const card = document.createElement('div');
    card.className = 'user-admin-card';
    card.innerHTML = `
        <div class="user-admin-info">
            <div class="user-admin-avatar">${escapeHTML(initial)}</div>
            <div>
                <div class="user-admin-email">${escapeHTML(email)}</div>
                <div class="user-admin-id">ID: ${u.id.substring(0, 8)}...</div>
            </div>
        </div>
        <div class="user-admin-controls" id="controls-${u.id}"></div>
    `;

    const controls = card.querySelector(`#controls-${u.id}`);

    const groupSelect = createSearchableSelect(
        GROUPS, u.group_name || GROUPS[0], 'Группа', `hidden-group-${u.id}`,
        async (newGroup) => { await updateUserProfile(u.id, { group_name: newGroup }); }
    );
    controls.appendChild(groupSelect);

    const currentRoleRus = Object.keys(roleMap).find(key => roleMap[key] === u.role) || 'Студент';
    const roleSelect = createSearchableSelect(
        ROLES, currentRoleRus, 'Роль', `hidden-role-${u.id}`,
        async (newRoleRus) => {
            await updateUserProfile(u.id, { role: roleMap[newRoleRus] });
            if (onRoleChange) onRoleChange();
        }
    );
    controls.appendChild(roleSelect);

    return card;
}
