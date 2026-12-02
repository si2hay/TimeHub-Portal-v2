/**
 * @file src/pages/auth/auth.logic.js
 * @description Валидация форм и запросы к Supabase.
 */
import { supabase } from '../../api/supabase-client.js';
import { GROUPS } from '../../constants/groups.js';
import { smartSearch } from '../../features/search.logic.js';
import { escapeHTML } from '../../features/sanitize.utils.js';

export function initAuthLogic(appUrl) {
    // Показ пароля
    const eyeOpen = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>`;
    const eyeClosed = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>`;

    document.querySelectorAll('.toggle-password').forEach(btn => {
        btn.addEventListener('click', () => {
            const targetId = btn.dataset.target;
            const input = document.getElementById(targetId);
            if (input.type === 'password') {
                input.type = 'text';
                btn.innerHTML = eyeOpen;
                btn.classList.add('active');
            } else {
                input.type = 'password';
                btn.innerHTML = eyeClosed;
                btn.classList.remove('active');
            }
        });
    });

    // Очистка ошибок при вводе
    document.querySelectorAll('input').forEach(input => {
        input.addEventListener('input', () => {
            input.classList.remove('input-error');
            const msgDiv = input.closest('.auth-form-panel').querySelector('.auth-message');
            if (msgDiv) {
                msgDiv.textContent = '';
                msgDiv.className = 'auth-message';
            }
        });
    });

    // Кастомный селект групп
    const groupCapsule = document.getElementById('group-capsule');
    const groupDropdown = document.getElementById('group-dropdown');
    const groupSearch = document.getElementById('group-search');
    const groupOptions = document.getElementById('group-options');
    const selectedGroupText = document.getElementById('selected-group-text');
    let selectedGroup = '';

    const renderOptions = (query = '') => {
        const filtered = smartSearch(GROUPS, query);
        if (filtered.length === 0) {
            groupOptions.innerHTML = '<div class="no-results">Ничего не найдено</div>';
            return;
        }
        groupOptions.innerHTML = filtered.map(g => `<div class="custom-option" data-value="${escapeHTML(g)}">${escapeHTML(g)}</div>`).join('');

        groupOptions.querySelectorAll('.custom-option').forEach(opt => {
            opt.addEventListener('click', () => {
                selectedGroup = opt.dataset.value;
                selectedGroupText.textContent = selectedGroup;
                groupCapsule.classList.remove('placeholder', 'input-error');
                groupDropdown.classList.remove('open');
                groupSearch.value = ''; 
                renderOptions(); 
            });
        });
    };

    renderOptions(); 

    groupCapsule.addEventListener('click', (e) => {
        e.stopPropagation();
        groupDropdown.classList.toggle('open');
        if (groupDropdown.classList.contains('open')) groupSearch.focus();
    });

    document.addEventListener('click', (e) => {
        if (!groupCapsule.contains(e.target) && !groupDropdown.contains(e.target)) {
            groupDropdown.classList.remove('open');
        }
    });

    groupSearch.addEventListener('input', (e) => renderOptions(e.target.value));

    const translateError = (msg) => {
        if (msg.includes('Invalid login credentials')) return 'Неверный email или пароль';
        if (msg.includes('User already registered')) return 'Этот email уже зарегистрирован';
        if (msg.includes('Password should be at least')) return 'Пароль слишком короткий';
        if (msg.includes('Unable to validate email')) return 'Некорректный формат email';
        return 'Ошибка: ' + msg;
    };

    // Вход
    document.getElementById('form-login').addEventListener('submit', async (e) => {
        e.preventDefault();
        const emailInput = document.getElementById('login-email');
        const passwordInput = document.getElementById('login-password');
        const msgDiv = document.getElementById('login-message');
        
        if (!emailInput.value || !passwordInput.value) {
            if (!emailInput.value) emailInput.classList.add('input-error');
            if (!passwordInput.value) passwordInput.classList.add('input-error');
            msgDiv.className = 'auth-message error';
            msgDiv.textContent = 'Заполните все поля!';
            return;
        }

        msgDiv.className = 'auth-message loading';
        msgDiv.textContent = 'Загрузка...';
        
        const { error } = await supabase.auth.signInWithPassword({
            email: emailInput.value,
            password: passwordInput.value
        });

        if (error) {
            msgDiv.className = 'auth-message error';
            msgDiv.textContent = translateError(error.message);
            emailInput.classList.add('input-error');
            passwordInput.classList.add('input-error');
        } else {
            msgDiv.className = 'auth-message success';
            msgDiv.textContent = 'Успешный вход!';
            setTimeout(() => { window.location.href = appUrl; }, 800);
        }
    });

    // Регистрация
    document.getElementById('form-register').addEventListener('submit', async (e) => {
        e.preventDefault();
        const emailInput = document.getElementById('reg-email');
        const passwordInput = document.getElementById('reg-password');
        const confirmInput = document.getElementById('reg-password-confirm');
        const msgDiv = document.getElementById('register-message');
        
        let hasError = false;

        if (!emailInput.value) { emailInput.classList.add('input-error'); hasError = true; }
        if (!passwordInput.value || passwordInput.value.length < 6) { passwordInput.classList.add('input-error'); hasError = true; }
        if (!confirmInput.value) { confirmInput.classList.add('input-error'); hasError = true; }
        if (!selectedGroup) { groupCapsule.classList.add('input-error'); hasError = true; }

        if (hasError) {
            msgDiv.className = 'auth-message error';
            msgDiv.textContent = 'Заполните выделенные поля!';
            return;
        }

        if (passwordInput.value !== confirmInput.value) {
            passwordInput.classList.add('input-error');
            confirmInput.classList.add('input-error');
            msgDiv.className = 'auth-message error';
            msgDiv.textContent = 'Пароли не совпадают!';
            return;
        }

        msgDiv.className = 'auth-message loading';
        msgDiv.textContent = 'Создание аккаунта...';

        const { error } = await supabase.auth.signUp({
            email: emailInput.value,
            password: passwordInput.value,
            options: { data: { group_name: selectedGroup } }
        });

        if (error) {
            msgDiv.className = 'auth-message error';
            msgDiv.textContent = translateError(error.message);
            emailInput.classList.add('input-error');
        } else {
            msgDiv.className = 'auth-message success';
            msgDiv.textContent = 'Аккаунт создан! Входим...';
            
            const { error: loginError } = await supabase.auth.signInWithPassword({ 
                email: emailInput.value, 
                password: passwordInput.value 
            });

            if (loginError) {
                msgDiv.className = 'auth-message success';
                msgDiv.textContent = 'Аккаунт создан! Проверьте почту для входа.';
            } else {
                setTimeout(() => { window.location.href = appUrl; }, 800);
            }
        }
    });
}
