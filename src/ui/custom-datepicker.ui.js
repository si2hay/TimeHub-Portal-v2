/**
 * @file src/ui/custom-datepicker.ui.js
 * @description Кастомный календарь с номерами учебных недель.
 */
import { getDatepickerHTML } from './datepicker/datepicker.template.js';
import { formatDate, getLocalDateStr } from './datepicker/datepicker.utils.js';
import { renderCalendarGrid } from './datepicker/datepicker.calendar.js';

// Глобальный слушатель для закрытия календарей
document.addEventListener('click', (e) => {
    document.querySelectorAll('.datepicker-dropdown.open').forEach(dropdown => {
        const wrapper = dropdown.closest('.custom-datepicker-wrapper');
        if (wrapper && !wrapper.contains(e.target)) {
            dropdown.classList.remove('open');
            let p = wrapper.parentElement;
            while (p) {
                if (p.classList.contains('allow-overflow')) {
                    p.classList.remove('allow-overflow');
                }
                p = p.parentElement;
            }
        }
    });
});

export function createDatepicker(initialDate, onChange, inputId = 'custom-date-input', align = 'left', allowClear = false) {
    const container = document.createElement('div');
    container.className = 'custom-datepicker-wrapper';

    let currentDate = initialDate ? new Date(initialDate) : new Date();
    let selectedDate = initialDate ? new Date(initialDate) : new Date();
    
    const hiddenInput = document.createElement('input');
    hiddenInput.type = 'hidden';
    hiddenInput.value = getLocalDateStr(selectedDate); // Исправлен баг с таймзоной
    hiddenInput.id = inputId;
    container.appendChild(hiddenInput);

    const uiDiv = document.createElement('div');
    uiDiv.innerHTML = getDatepickerHTML(allowClear);
    container.appendChild(uiDiv);

    const capsule = uiDiv.querySelector('.datepicker-capsule');
    const textEl = uiDiv.querySelector('.date-text');
    const dropdown = uiDiv.querySelector('.datepicker-dropdown');
    
    if (align === 'right') dropdown.classList.add('align-right');
    
    textEl.textContent = formatDate(selectedDate);

    const toggleParentStyles = (isOpen) => {
        let el = container.parentElement;
        while (el) {
            if (el.tagName !== 'BODY' && el.tagName !== 'HTML') {
                el.classList.toggle('allow-overflow', isOpen);
            }
            el = el.parentElement;
        }
    };

    const handleSelect = (dateStr) => {
        selectedDate = new Date(dateStr);
        hiddenInput.value = dateStr;
        textEl.textContent = formatDate(selectedDate);
        
        closeDropdown();
        if (onChange) onChange(dateStr);
        renderCalendarGrid(uiDiv, currentDate, hiddenInput, handleSelect);
    };

    const openDropdown = () => {
        document.querySelectorAll('.datepicker-dropdown.open').forEach(d => {
            if (d !== dropdown) {
                d.classList.remove('open');
                let p = d.parentElement;
                while (p) {
                    if (p.classList.contains('allow-overflow')) p.classList.remove('allow-overflow');
                    p = p.parentElement;
                }
            }
        });
        
        dropdown.classList.add('open');
        toggleParentStyles(true);
        renderCalendarGrid(uiDiv, currentDate, hiddenInput, handleSelect);
    };

    const closeDropdown = () => {
        dropdown.classList.remove('open');
        toggleParentStyles(false);
    };

    capsule.addEventListener('click', (e) => {
        e.stopPropagation();
        if (dropdown.classList.contains('open')) closeDropdown();
        else openDropdown();
    });

    if (allowClear) {
        uiDiv.querySelector('.dp-clear-btn').addEventListener('click', (e) => {
            e.stopPropagation();
            hiddenInput.value = '';
            textEl.textContent = 'Выберите дату';
            closeDropdown();
            if (onChange) onChange(null);
        });
    }

    uiDiv.querySelector('.prev').addEventListener('click', (e) => {
        e.stopPropagation();
        currentDate.setMonth(currentDate.getMonth() - 1);
        renderCalendarGrid(uiDiv, currentDate, hiddenInput, handleSelect);
    });

    uiDiv.querySelector('.next').addEventListener('click', (e) => {
        e.stopPropagation();
        currentDate.setMonth(currentDate.getMonth() + 1);
        renderCalendarGrid(uiDiv, currentDate, hiddenInput, handleSelect);
    });

    container.updateDate = (newDateStr) => {
        if (!newDateStr) {
            hiddenInput.value = '';
            textEl.textContent = 'Выберите дату';
            return;
        }
        selectedDate = new Date(newDateStr);
        currentDate = new Date(newDateStr);
        hiddenInput.value = newDateStr;
        textEl.textContent = formatDate(selectedDate);
        renderCalendarGrid(uiDiv, currentDate, hiddenInput, handleSelect);
    };

    return container;
}