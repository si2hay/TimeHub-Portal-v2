/**
 * @file src/pages/auth/auth.template.js
 * @description HTML-шаблон страницы авторизации.
 */
export function getAuthHTML() {
    const eyeOpen = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>`;
    const eyeClosed = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>`;

    return `
        <div class="auth-wrapper">
            <div class="auth-bg">
                <div class="lava-blob blob-1"></div>
                <div class="lava-blob blob-2"></div>
                <div class="lava-blob blob-3"></div>
                <div class="lava-blob blob-4"></div>
                <div class="lava-blob blob-5"></div>
            </div>

            <div class="auth-split-container" id="auth-container">
                <div class="auth-forms-track" id="auth-track">
                    
                    <!-- ВХОД -->
                    <div class="auth-form-panel login-panel">
                        <h2 class="auth-title">Вход в TimeHub</h2>
                        <form id="form-login" class="auth-form" novalidate>
                            <div class="input-wrapper liquid-input">
                                <input type="email" id="login-email" placeholder="Email" required>
                                <div class="input-liquid-fill"></div>
                            </div>
                            <div class="input-wrapper liquid-input">
                                <input type="password" id="login-password" placeholder="Пароль" required minlength="6">
                                <button type="button" class="toggle-password" data-target="login-password">${eyeClosed}</button>
                                <div class="input-liquid-fill"></div>
                            </div>
                            <button type="submit" class="btn btn-primary btn-full auth-submit-btn liquid-btn">
                                <span class="btn-text">Войти</span>
                            </button>
                        </form>
                        <div id="login-message" class="auth-message"></div>
                        
                        <div class="mobile-switch">
                            Нет аккаунта? <a href="#" id="goto-register-link">Создать</a>
                        </div>
                    </div>

                    <!-- РЕГИСТРАЦИЯ -->
                    <div class="auth-form-panel register-panel">
                        <h2 class="auth-title">Создать аккаунт</h2>
                        <form id="form-register" class="auth-form" novalidate>
                            <div class="input-wrapper liquid-input">
                                <input type="email" id="reg-email" placeholder="Email" required>
                                <div class="input-liquid-fill"></div>
                            </div>
                            <div class="input-wrapper liquid-input">
                                <input type="password" id="reg-password" placeholder="Пароль (мин. 6 символов)" required minlength="6">
                                <button type="button" class="toggle-password" data-target="reg-password">${eyeClosed}</button>
                                <div class="input-liquid-fill"></div>
                            </div>
                            <div class="input-wrapper liquid-input">
                                <input type="password" id="reg-password-confirm" placeholder="Повторите пароль" required minlength="6">
                                <button type="button" class="toggle-password" data-target="reg-password-confirm">${eyeClosed}</button>
                                <div class="input-liquid-fill"></div>
                            </div>
                            
                            <div class="input-wrapper custom-select-wrapper" id="group-select-wrapper">
                                <div class="custom-capsule placeholder" id="group-capsule">
                                    <span id="selected-group-text">Выберите свою группу</span>
                                    <span class="arrow">▼</span>
                                </div>
                                <div class="custom-dropdown" id="group-dropdown">
                                    <div class="dropdown-search-wrapper">
                                        <input type="text" id="group-search" placeholder="🔍 Умный поиск..." autocomplete="off">
                                    </div>
                                    <div class="custom-options" id="group-options"></div>
                                </div>
                            </div>

                            <button type="submit" class="btn btn-success btn-full auth-submit-btn liquid-btn">
                                <span class="btn-text">Зарегистрироваться</span>
                            </button>
                        </form>
                        <div id="register-message" class="auth-message"></div>

                        <div class="mobile-switch">
                            Уже есть аккаунт? <a href="#" id="goto-login-link">Войти</a>
                        </div>
                    </div>
                </div>

                <!-- Шторка для ПК -->
                <div class="auth-overlay-panel" id="auth-overlay">
                    <div class="overlay-content" id="overlay-content-right">
                        <h2>Привет, друг!</h2>
                        <p>Ты у нас впервые? Создай аккаунт, чтобы видеть расписание своей группы.</p>
                        <button type="button" class="btn-glass-cta liquid-btn" id="btn-switch-register">
                            <span class="arrow-icon">←</span> <span class="btn-text">Создать аккаунт</span>
                        </button>
                    </div>

                    <div class="overlay-content" id="overlay-content-left">
                        <h2>С возвращением!</h2>
                        <p>Уже есть аккаунт? Войди, чтобы оставаться на связи с расписанием.</p>
                        <button type="button" class="btn-glass-cta liquid-btn" id="btn-switch-login">
                            <span class="btn-text">Войти</span> <span class="arrow-icon">→</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
}
