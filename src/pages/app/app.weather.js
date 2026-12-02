/**
 * @file src/pages/app/app.weather.js
 * @description Vidget pogody.
 */
import { loadWeatherWidget } from '../../ui/weather-widget.ui.js';

export async function initWeather(ctx) {
    const weatherProvider = localStorage.getItem('weatherProvider') || 'open-meteo';
    await loadWeatherWidget(weatherProvider);
}
