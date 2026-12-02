/**
 * @file src/pages/app.page.js
 * @description Главный дирижер приложения. Связывает все модули.
 */
import { supabase } from '../api/supabase-client.js';
import { initTransitions } from '../ui/transitions.ui.js';
import { getCurrentWeek, getCurrentDay, getTodayDateString } from '../features/date.logic.js';
import { getSmartViewState } from '../features/smart-view.logic.js';
import { applyUserSettings } from '../ui/settings.ui.js';

import { createScheduleStore } from './app/schedule.store.js';
import { createNotesStore } from './app/notes.store.js';

import { createAppContext } from './app/app.context.js';
import { loadProfile } from './app/app.profile.js';
import { initLayout } from './app/app.layout.js';
import { initHeader } from './app/app.header.js';
import { initSchedule } from './app/app.schedule.js';
import { initSwipe } from './app/app.swipe.js';
import { initTimer } from './app/app.timer.js';
import { initWeather } from './app/app.weather.js';

async function initApp() {
    initTransitions();

    const tg = window.Telegram?.WebApp;
    if (tg) {
        tg.ready();
        tg.expand();
        tg.disableVerticalSwipes(); 
        tg.enableClosingConfirmation(); 
        tg.BackButton.hide(); 
    }

    const appDiv = document.getElementById('app');
    appDiv.innerHTML = '<div style="text-align:center; padding: 50px;">Загрузка...</div>';

    const initPage = async (session) => {
        const { profile, isStreakUpdated } = await loadProfile(session);
        
        applyUserSettings(profile.settings);

        const ctx = createAppContext();
        ctx.profile = profile;
        ctx.isStreakUpdated = isStreakUpdated;
        ctx.userGroup = profile.group_name || '26 АТП-2Бо';
        
        ctx.realDay = getCurrentDay();
        ctx.realWeek = getCurrentWeek();
        ctx.realDateStr = getTodayDateString();

        const initialView = getSmartViewState(ctx.userGroup);
        ctx.weekOffset = initialView.offset; 
        ctx.selectedDay = initialView.day; 

        ctx.scheduleStore = createScheduleStore(ctx.userGroup);
        ctx.notesStore = createNotesStore(session.user.id);
        await ctx.notesStore.init();

        initLayout(ctx);
        initHeader(ctx);
        initSchedule(ctx);
        initSwipe(ctx);
        initTimer(ctx);
        
        await ctx.loadWeekData(false);
        await initWeather(ctx);
    };

    supabase.auth.onAuthStateChange((event, session) => {
        if (event === 'INITIAL_SESSION') {
            if (session) {
                initPage(session);
            } else {
                window.location.href = `${import.meta.env.BASE_URL}index.html`;
            }
        }
    });
}

initApp();