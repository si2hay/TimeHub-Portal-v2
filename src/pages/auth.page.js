/**
 * @file src/pages/auth.page.js
 * @description Логика авторизации. Собирает модули.
 */
import { supabase } from '../api/supabase-client.js';
import { initParticles } from '../ui/particles.ui.js';
import { initTransitions } from '../ui/transitions.ui.js';
import { getAuthHTML } from './auth/auth.template.js';
import { initAuthSwipe } from './auth/auth.swipe.js';
import { initAuthLogic } from './auth/auth.logic.js';

async function initAuth() {
    initTransitions();

    const appDiv = document.getElementById('app');
    const appUrl = `${import.meta.env.BASE_URL}pages/app.html`;

    document.body.classList.add('theme-glass');
    
    const isMobile = window.matchMedia('(max-width: 768px)').matches;
    initParticles(isMobile ? 10 : 20);

    const { data: { session } } = await supabase.auth.getSession();
    if (session) {
        window.location.href = appUrl;
        return;
    }

    appDiv.innerHTML = getAuthHTML();

    // --- ЛОГИКА ПЕРЕКЛЮЧЕНИЯ ---
    const authContainer = document.getElementById('auth-container');
    const authTrack = document.getElementById('auth-track');
    const contentRight = document.getElementById('overlay-content-right');
    const contentLeft = document.getElementById('overlay-content-left');
    
    contentLeft.style.opacity = '0';
    contentLeft.style.pointerEvents = 'none';
    contentRight.style.opacity = '1';
    contentRight.style.pointerEvents = 'all';

    let isRegisterMode = false;

    const switchToRegister = (e) => {
        if (e) e.preventDefault();
        isRegisterMode = true;
        authContainer.classList.add('is-register');
        contentRight.style.opacity = '0';
        contentRight.style.pointerEvents = 'none';
        contentLeft.style.opacity = '1';
        contentLeft.style.pointerEvents = 'all';
    };

    const switchToLogin = (e) => {
        if (e) e.preventDefault();
        isRegisterMode = false;
        authContainer.classList.remove('is-register');
        contentLeft.style.opacity = '0';
        contentLeft.style.pointerEvents = 'none';
        contentRight.style.opacity = '1';
        contentRight.style.pointerEvents = 'all';
    };

    document.getElementById('btn-switch-register').addEventListener('click', switchToRegister);
    document.getElementById('btn-switch-login').addEventListener('click', switchToLogin);
    document.getElementById('goto-register-link').addEventListener('click', switchToRegister);
    document.getElementById('goto-login-link').addEventListener('click', switchToLogin);

    // Инициализация модулей
    initAuthSwipe(authContainer, authTrack, isMobile, switchToRegister, switchToLogin, () => isRegisterMode);
    initAuthLogic(appUrl);
}

initAuth();
