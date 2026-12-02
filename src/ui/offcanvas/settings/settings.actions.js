/**
 * @file src/ui/offcanvas/settings/settings.actions.js
 * @description Логика сохранения и сброса настроек.
 */
import { supabase } from '../../../api/supabase-client.js';
import { applyUserSettings } from '../../settings.ui.js';
import { setupHoldButton } from '../../utils/hold-button.ui.js';

export function createSaveHandler(userId, currentSettings) {
    return async () => {
        applyUserSettings(currentSettings);
        if (userId) {
            await supabase.from('profiles').update({ settings: currentSettings }).eq('id', userId);
        }
    };
}

export function initResetButton(container, userId, getCurrentSettings, setCurrentSettings, defaultColors) {
    const btnResetSettings = container.querySelector('#btn-reset-settings');
    setupHoldButton(btnResetSettings, async () => {
        const resetSettings = {
            font: 'russoone',
            fontSize: 10, borderRadius: 12,
            useCustomColors: false, colors: { ...defaultColors },
            gradient: { enabled: false, color1: '#0f1115', color2: '#2c5364', angle: 135 },
            bgUrl: '', bgDarkness: 0, bgBlur: 0, particlesEnabled: false, particleCount: 30, theme: 'theme-glass'
        };
        
        setCurrentSettings(resetSettings);
        applyUserSettings(resetSettings);
        if (userId) {
            await supabase.from('profiles').update({ settings: resetSettings }).eq('id', userId);
        }
        window.location.reload();
    }, 3000);
}
