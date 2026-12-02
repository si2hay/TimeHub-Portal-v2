/**
 * @file src/ui/datepicker/datepicker.utils.js
 * @description Утилиты для форматирования дат в календаре.
 */

export function formatDate(date) {
    if (!date) return 'Выберите дату';
    const d = String(date.getDate()).padStart(2, '0');
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const y = date.getFullYear();
    return `${d}.${m}.${y}`;
}

export function getLocalDateStr(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}
