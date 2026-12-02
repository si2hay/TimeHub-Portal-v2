/**
 * @file src/ui/offcanvas-settings.ui.js
 * @description Экран настроек (кастомизация) внутри off-canvas.
 */
import { applyUserSettings } from './settings.ui.js';
import { createDebugZone } from './debug.ui.js';
import { setupAppearanceGroup } from './offcanvas/settings/appearance.group.js';
import { setupColorsGroup } from './offcanvas/settings/colors.group.js';
import { setupBackgroundGroup } from './offcanvas/settings/background.group.js';
import { getSettingsHTML } from './offcanvas/settings/settings.template.js';
import { createSaveHandler, initResetButton } from './offcanvas/settings/settings.actions.js';

export function renderSettingsView(container, profile) {
    const userId = profile?.id;
    const settings = profile?.settings || {};

    const defaultColors = { accent: '#0062b1', surface: 'rgba(26, 29, 36, 0.7)', text: '#e2e8f0', textMuted: '#94a3b8' };
    const colors = { ...defaultColors, ...(settings.colors || {}) };
    const gradient = settings.gradient || { enabled: false, color1: '#0f1115', color2: '#2c5364', angle: 135 };
    const particleCount = settings.particleCount || 30;

    let currentSettings = JSON.parse(JSON.stringify(settings));
    if (!currentSettings.colors) currentSettings.colors = { ...defaultColors };
    if (!currentSettings.gradient) currentSettings.gradient = { ...gradient };
    if (!currentSettings.particleCount) currentSettings.particleCount = 30;

    container.innerHTML = getSettingsHTML(settings, colors, gradient, particleCount);

    const save = createSaveHandler(userId, currentSettings);

    // Инициализация групп настроек
    setupAppearanceGroup(container, currentSettings, save);
    setupColorsGroup(container, currentSettings, save, applyUserSettings);
    setupBackgroundGroup(container, currentSettings, save);

    // Сброс всех настроек
    initResetButton(container, userId, () => currentSettings, (newSettings) => { currentSettings = newSettings; }, defaultColors);

    // Сворачивание групп (аккордеон)
    container.querySelectorAll('.settings-header').forEach(hdr => {
        hdr.addEventListener('click', () => {
            const group = hdr.parentElement;
            const isActive = group.classList.contains('active');
            container.querySelectorAll('.settings-group').forEach(g => g.classList.remove('active'));
            if (!isActive) group.classList.add('active');
        });
    });

    // DANGER ZONE
    const debugZone = createDebugZone(profile);
    if (debugZone) {
        const dzc = container.querySelector('#debug-zone-container');
        dzc.appendChild(debugZone);
        const header = debugZone.querySelector('.settings-header');
        header.addEventListener('click', () => {
            const isActive = debugZone.classList.contains('active');
            container.querySelectorAll('.settings-group').forEach(g => g.classList.remove('active'));
            if (!isActive) debugZone.classList.add('active');
        });
    }
}
