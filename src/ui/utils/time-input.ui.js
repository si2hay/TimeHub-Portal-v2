/**
 * @file src/ui/utils/time-input.ui.js
 * @description Утилита для ввода времени с автоформатированием (ЧЧ:ММ).
 */

export function setupTimeInput(input, nextInput = null) {
    input.type = 'text';
    input.setAttribute('inputmode', 'numeric');
    input.setAttribute('maxlength', '5');
    input.setAttribute('placeholder', 'ЧЧ:ММ');
    
    input.addEventListener('input', (e) => {
        let val = e.target.value.replace(/\D/g, '');
        if (val.length > 4) val = val.slice(0, 4);
        if (val.length >= 3) val = val.slice(0, 2) + ':' + val.slice(2);
        e.target.value = val;
        if (val.length === 5 && nextInput) setTimeout(() => nextInput.focus(), 50);
    });
    input.addEventListener('blur', (e) => {
        if (e.target.value.length > 0 && e.target.value.length < 5) e.target.value = '';
    });
}
