/**
 * @file src/pages/admin.page.js
 * @description Логика админ-панели. Исправлено: при открытии вкладка "Расписание" активна, а не просто подсвечена.
 */
import { supabase } from '../api/supabase-client.js';
import { getUserProfile } from '../api/profile.api.js';
import { cleanOldSubstitutions } from '../api/substitution.api.js'; 
import { applyUserSettings } from '../ui/settings.ui.js';
import { renderAdminLayout } from '../ui/admin.ui.js';
import { initScheduleTab } from './admin/schedule.admin.js';
import { initSubstitutionTab } from './admin/substitution.admin.js';
import { initConsultationsTab } from './admin/consultations.admin.js';
import { initUsersTab } from './admin/users.admin.js';
import { initNotesTab } from './admin/notes.admin.js';
import { initTransitions } from '../ui/transitions.ui.js';

async function initAdminPanel() {
    initTransitions();

    const appDiv = document.getElementById('admin-app');
    appDiv.innerHTML = '<div style="text-align:center; padding: 50px;">Проверка прав...</div>';

    supabase.auth.onAuthStateChange(async (event, session) => {
        if (event !== 'INITIAL_SESSION') return;

        if (!session) {
            window.location.href = `${import.meta.env.BASE_URL}index.html`;
            return;
        }

        const profile = await getUserProfile(session.user.id);
        const allowedRoles = ['admin', 'sap', 'starosta'];

        if (!profile || !allowedRoles.includes(profile.role)) {
            alert('У тебя нет прав для входа в админку!');
            window.location.href = `${import.meta.env.BASE_URL}pages/app.html`;
            return;
        }

        if (profile.role === 'admin' || profile.role === 'sap') {
            cleanOldSubstitutions(); 
        }

        applyUserSettings(profile.settings);

        appDiv.innerHTML = '';
        const handleLogout = async () => {
            await supabase.auth.signOut();
            window.location.href = `${import.meta.env.BASE_URL}index.html`;
        };

        const layout = renderAdminLayout(session.user.email, profile.role, handleLogout);
        appDiv.appendChild(layout);

        const contentArea = document.getElementById('admin-content');
        const tabs = document.querySelectorAll('.admin-tab');

        const switchTab = (clickedTab) => {
            tabs.forEach(t => t.classList.remove('active'));
            clickedTab.classList.add('active');

            const target = clickedTab.dataset.target;
            
            contentArea.style.animation = 'none';
            contentArea.offsetHeight;
            contentArea.style.animation = 'fadeInUp 0.3s ease forwards';

            if (target === 'schedule') initScheduleTab(contentArea, profile);
            if (target === 'substitutions') initSubstitutionTab(contentArea, profile);
            if (target === 'notes') initNotesTab(contentArea, profile);
            if (target === 'consultations') initConsultationsTab(contentArea);
            if (target === 'users' && allowedRoles.includes(profile.role) && profile.role !== 'starosta') {
                initUsersTab(contentArea);
            }
        };

        tabs.forEach(tab => {
            tab.addEventListener('click', () => switchTab(tab));
        });

        // ФИКС: Автоматически открываем первую доступную вкладку при загрузке (Расписание)
        const firstTab = document.querySelector('.admin-tab');
        if (firstTab) switchTab(firstTab);
    });
}

initAdminPanel();