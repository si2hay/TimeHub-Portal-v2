/**
 * @file src/ui/schedule.ui.js
 * @description Отрисовка карточек расписания, скелетонов и полного расписания.
 */
import { getBellsForGroup } from '../features/bells.logic.js';
import { getDayNameRus } from '../features/date.logic.js';
import { escapeHTML } from '../features/sanitize.utils.js';
import { renderLessonTasks } from './lesson-tasks.ui.js';
import { countUndone } from '../features/notes.logic.js';

export function renderSkeleton() {
    const container = document.createElement('div');
    container.className = 'schedule-slide-content';
    
    for (let i = 0; i < 4; i++) {
        const card = document.createElement('div');
        card.className = 'schedule-card glass-panel skeleton-card';
        card.innerHTML = `
            <div class="lesson-time skeleton-block" style="width: 90px; border-right: none;"></div>
            <div class="lesson-info">
                <div class="skeleton-block" style="width: 60%; height: 20px; margin-bottom: 8px;"></div>
                <div class="skeleton-block" style="width: 40%; height: 14px;"></div>
            </div>
        `;
        container.appendChild(card);
    }
    return container;
}

export function renderSchedule(lessons, userGroup, notesStore = null, expandedSubjects = []) {
    const container = document.createElement('div');
    container.className = 'schedule-slide-content';

    if (!lessons || lessons.length === 0) {
        container.innerHTML = `
            <div class="glass-panel empty-schedule">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="margin-bottom: 10px; opacity: 0.6;">
                    <path d="M18 8h1a4 4 0 0 1 0 8h-1"></path>
                    <path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"></path>
                </svg>
                <div>На этот день пар нет 🎉</div>
            </div>
        `;
        return container;
    }

    const bells = getBellsForGroup(userGroup);

    lessons.forEach((lesson) => {
        const bell = bells.find(b => b.pair === lesson.pair_num);
        const timeStart = lesson.custom_start || (bell ? bell.start : '');
        const timeEnd = lesson.custom_end || (bell ? bell.end : '');

        const isSub = lesson.is_substitution;
        const cardClass = isSub ? 'schedule-card glass-panel is-substitution' : 'schedule-card glass-panel';
        const badge = isSub ? '<div class="badge-substitution">Замена</div>' : '';

        const subjectNotes = notesStore ? notesStore.getForSubject(lesson.subject) : [];
        const undone = notesStore ? countUndone(subjectNotes, notesStore.isDone) : 0;
        
        const taskBadge = undone > 0 
            ? `<div class="task-badge">📝 ${undone}</div>` 
            : `<div class="task-badge empty-badge">📝</div>`;

        const cardWrapper = document.createElement('div');
        cardWrapper.className = 'schedule-card-wrapper';

        const card = document.createElement('div');
        card.className = cardClass + ' clickable-card';
        
        if (expandedSubjects.includes(lesson.subject)) {
            card.classList.add('expanded');
        }
        
        card.innerHTML = `
            ${badge}
            <div class="lesson-main-row">
                <div class="lesson-time">
                    <div class="lesson-num">${escapeHTML(lesson.pair_num)}</div>
                    <div class="lesson-clock">${escapeHTML(timeStart)} - ${escapeHTML(timeEnd)}</div>
                </div>
                <div class="lesson-info">
                    <div class="lesson-subject">${escapeHTML(lesson.subject)}</div>
                    <div class="lesson-details">
                        <span class="lesson-room">📍 ${escapeHTML(lesson.room)}</span>
                        ${lesson.teacher ? `<span class="lesson-teacher">👤 ${escapeHTML(lesson.teacher)}</span>` : ''}
                    </div>
                </div>
                ${taskBadge}
            </div>
        `;

        // Всегда рендерим контейнер задач, даже если их 0
        if (notesStore) {
            const tasksContainer = document.createElement('div');
            tasksContainer.className = 'lesson-tasks-wrapper';
            
            const { element } = renderLessonTasks(subjectNotes, notesStore, lesson.subject, () => {
                document.dispatchEvent(new CustomEvent('notes-updated'));
            });
            tasksContainer.appendChild(element);
            card.appendChild(tasksContainer);

            card.addEventListener('click', (e) => {
                if (e.target.closest('.lesson-tasks-container') || e.target.closest('.custom-datepicker-wrapper')) return;
                if (document.body.classList.contains('is-swiping')) return;

                const isExpanded = card.classList.contains('expanded');
                document.querySelectorAll('.schedule-card.expanded').forEach(c => {
                    if (c !== card) c.classList.remove('expanded');
                });
                card.classList.toggle('expanded', !isExpanded);
            });
        }

        cardWrapper.appendChild(card);
        container.appendChild(cardWrapper);
    });

    return container;
}

export function renderFullSchedule(groupName, weeksData) {
    const container = document.createElement('div');
    container.className = 'full-schedule-container';

    weeksData.forEach(week => {
        const weekHeader = document.createElement('h3');
        weekHeader.className = 'full-schedule-week-title';
        weekHeader.textContent = `${week.weekNum} неделя`;
        container.appendChild(weekHeader);

        week.days.forEach(day => {
            const dayHeader = document.createElement('h4');
            dayHeader.className = 'full-schedule-day-title';
            dayHeader.textContent = getDayNameRus(day.dayNum);
            container.appendChild(dayHeader);

            const scheduleContent = renderSchedule(day.lessons, groupName, null);
            container.appendChild(scheduleContent);
        });
    });

    return container;
}