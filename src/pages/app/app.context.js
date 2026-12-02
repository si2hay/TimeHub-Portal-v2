/**
 * @file src/pages/app/app.context.js
 * @description Edinity context prilozheniya. Hranit sostoyanie i DOM-ssylki.
 */

export function createAppContext() {
    return {
        // Sostoyanie
        weekOffset: 0,
        selectedDay: 1,
        currentLessons: [],
        userGroup: '',
        realDay: 0,
        realWeek: 0,
        realDateStr: '',
        profile: null,
        scheduleStore: null,
        notesStore: null,
        
        // DOM-elementy (zapolnyayutsya v layout)
        contentEl: null,
        viewport: null,
        dotsContainer: null,
        weekLabelEl: null,

        // Metody (zaglushki, perezapisyvayutsya modulyami)
        updateHeaderAndCalendar: () => {},
        loadWeekData: async () => {},
        updateContent: () => {},
        updateTimer: () => {},
        commitSwipe: () => {},
        jumpToDay: () => {},
    };
}
