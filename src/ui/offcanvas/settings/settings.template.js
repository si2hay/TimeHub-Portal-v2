/**
 * @file src/ui/offcanvas/settings/settings.template.js
 * @description HTML-шаблон для экрана настроек.
 */

export function getSettingsHTML(settings, colors, gradient, particleCount) {
    return `
        <div class="settings-group glass-panel active">
            <div class="settings-header"><span>Оформление</span><span class="arrow">▼</span></div>
            <div class="settings-content"><div class="settings-inner">
                <div class="setting-row" style="flex-direction: column; align-items: flex-start; gap: 5px;">
                    <span class="label">Шрифт</span>
                    <div id="font-select-container" style="width: 100%;"></div>
                </div>
                <div class="setting-row" style="flex-direction: column; align-items: flex-start; gap: 5px;">
                    <span class="label">Тема оформления</span>
                    <div id="theme-select-container" style="width: 100%;"></div>
                </div>
                <div class="setting-row">
                    <span class="label">Размер (10-ст.)</span>
                    <div class="slider-wrapper">
                        <input type="range" id="font-size-range" min="1" max="25" value="${settings.fontSize || 10}">
                        <input type="number" id="font-size-input" class="slider-input" min="1" max="25" value="${settings.fontSize || 10}">
                    </div>
                </div>
                <div class="setting-row">
                    <span class="label">Скругление</span>
                    <div class="slider-wrapper">
                        <input type="range" id="radius-range" min="0" max="32" value="${settings.borderRadius || 12}">
                        <input type="number" id="radius-input" class="slider-input" min="0" max="32" value="${settings.borderRadius || 12}">
                    </div>
                </div>
                <div class="setting-row">
                    <span class="label">Частицы на фоне</span>
                    <label class="toggle-switch">
                        <input type="checkbox" id="toggle-particles" ${settings.particlesEnabled ? 'checked' : ''}>
                        <span class="toggle-slider"></span>
                    </label>
                </div>
                <div class="setting-row" id="particle-count-row" style="display: ${settings.particlesEnabled ? 'flex' : 'none'};">
                    <span class="label">Кол-во частиц</span>
                    <div class="slider-wrapper">
                        <input type="range" id="particle-count-range" min="10" max="150" step="5" value="${particleCount}">
                        <input type="number" id="particle-count-input" class="slider-input" min="10" max="150" step="5" value="${particleCount}">
                    </div>
                </div>
                <div class="setting-row" style="flex-direction: column; align-items: flex-start; gap: 5px; margin-top: 10px; border-top: 1px solid var(--border-color); padding-top: 10px;">
                    <span class="label">Провайдер погоды</span>
                    <div id="weather-provider-container" style="width: 100%;"></div>
                </div>
            </div></div>
        </div>

        <div class="settings-group glass-panel">
            <div class="settings-header"><span>Свои цвета</span><span class="arrow">▼</span></div>
            <div class="settings-content"><div class="settings-inner">
                <div class="setting-row"><span class="label">Вкл. свои цвета</span><label class="toggle-switch"><input type="checkbox" id="toggle-custom-colors" ${settings.useCustomColors ? 'checked' : ''}><span class="toggle-slider"></span></label></div>
                <div class="setting-row"><span class="label">Акцент</span> <input type="color" id="color-accent" value="${colors.accent}"></div>
                <div class="setting-row"><span class="label">Карточки</span> <input type="color" id="color-surface" value="#1a1d24"></div>
                <div class="setting-row"><span class="label">Осн. текст</span> <input type="color" id="color-text" value="${colors.text}"></div>
                <div class="setting-row"><span class="label">Второст. текст</span> <input type="color" id="color-text-muted" value="${colors.textMuted}"></div>
                <div class="setting-row" style="margin-top: 10px; border-top: 1px solid rgba(255,255,255,0.05); padding-top: 10px;"><span class="label">Градиент на фоне</span><label class="toggle-switch"><input type="checkbox" id="toggle-gradient" ${gradient.enabled ? 'checked' : ''}><span class="toggle-slider"></span></label></div>
                <div class="setting-row"><span class="label">Цвет 1</span> <input type="color" id="grad-color1" value="${gradient.color1}"></div>
                <div class="setting-row"><span class="label">Цвет 2</span> <input type="color" id="grad-color2" value="${gradient.color2}"></div>
                <div class="setting-row"><span class="label">Угол</span><div class="slider-wrapper"><input type="range" id="grad-angle" min="0" max="360" value="${gradient.angle}"><input type="number" id="grad-angle-input" class="slider-input" min="0" max="360" value="${gradient.angle}"></div></div>
            </div></div>
        </div>

        <div class="settings-group glass-panel">
            <div class="settings-header"><span>Фон сайта</span><span class="arrow">▼</span></div>
            <div class="settings-content"><div class="settings-inner">
                <div class="setting-row" style="flex-direction: column; align-items: flex-start; gap: 8px;"><span class="label">Ссылка на медиа (URL)</span><input type="text" id="bg-url" class="admin-select" value="${settings.bgUrl || ''}" placeholder="https://..." style="width: 100%;"></div>
                
                <div class="setting-row">
                    <span class="label">Затемнение</span>
                    <div class="slider-wrapper">
                        <input type="range" id="bg-darkness" min="0" max="10" value="${settings.bgDarkness || 0}">
                        <input type="number" id="bg-darkness-input" class="slider-input" min="0" max="10" value="${settings.bgDarkness || 0}">
                    </div>
                </div>
                <div class="setting-row">
                    <span class="label">Размытие</span>
                    <div class="slider-wrapper">
                        <input type="range" id="bg-blur" min="0" max="10" value="${settings.bgBlur || 0}">
                        <input type="number" id="bg-blur-input" class="slider-input" min="0" max="10" value="${settings.bgBlur || 0}">
                    </div>
                </div>

                <button id="btn-theme-from-bg" class="btn btn-primary btn-full" style="margin-top: 10px;">✨ Взять цвета с фона</button>
                <button id="btn-remove-bg" class="btn btn-danger btn-full btn-hold-action btn-hold-long" style="margin-top: 10px;">Удалить фон</button>
            </div></div>
        </div>

        <div id="debug-zone-container"></div>

        <button id="btn-reset-settings" class="btn btn-danger btn-full btn-hold-action btn-hold-long" style="margin-top: 20px;">Сбросить все настройки</button>
    `;
}
