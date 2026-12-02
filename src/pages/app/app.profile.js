/**
 * @file src/pages/app/app.profile.js
 * @description Zagruzka profilya i obnovlenie strika.
 */
import { supabase } from '../../api/supabase-client.js';
import { getUserProfile } from '../../api/profile.api.js';
import { updateStreak } from '../../features/streak.logic.js';

export async function loadProfile(session) {
    let profile = await getUserProfile(session.user.id);
    
    // Fallback, esli trigger v DD ne srabotal
    if (!profile) {
        profile = {
            id: session.user.id,
            email: session.user.email,
            role: 'student',
            group_name: session.user.user_metadata?.group_name || '26 АТП-2Бв',
            settings: {}
        };
        await supabase.from('profiles').insert([profile]);
    }

    const settings = profile.settings || {};
    const currentStreak = settings.streak || 0;
    const lastVisit = settings.last_streak_timestamp || null;
    
    const { newStreak, isUpdated } = updateStreak(currentStreak, lastVisit);
    
    if (isUpdated) {
        const newSettings = { ...settings, streak: newStreak, last_streak_timestamp: Date.now() };
        profile.settings = newSettings;
        // Fonovyy apdex v DD
        supabase.from('profiles').update({ settings: newSettings }).eq('id', session.user.id).then();
    }

    return { profile, isStreakUpdated: isUpdated };
}
