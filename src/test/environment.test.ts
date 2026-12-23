import { expect, it, vi, afterEach } from 'vitest';
import { CITIES, fetchWeather, generateAlerts, getAQICategory } from '../lib/environmentApi';

const city = { city: CITIES[0], airQuality: [], weather: [], currentPM25: 55, currentTemp: 40, totalRainfall24h: 20, forestCover: 10 };
afterEach(() => vi.unstubAllGlobals());

it('leaves readings at each alert threshold unflagged', () => {
  expect(generateAlerts([city])).toEqual([]);
});
it('orders critical heat before a pollution warning', () => {
  expect(generateAlerts([{ ...city, currentTemp: 41, currentPM25: 60 }]).map(a => a.type)).toEqual(['temperature', 'air_quality']);
});
it.each([[20, undefined], [21, 'warning'], [50, 'warning'], [51, 'critical']])('checks rainfall at %s mm', (totalRainfall24h, severity) => {
  expect(generateAlerts([{ ...city, totalRainfall24h }])[0]?.severity).toBe(severity);
});
it('changes the display category above the first cutoff', () => {
  expect([12, 12.1].map(n => getAQICategory(n).label)).toEqual(['Good', 'Moderate']);
});
it('identifies the city on a failed weather request', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ok: false}));
  await expect(fetchWeather(city.city)).rejects.toThrow(city.city.name);
});
