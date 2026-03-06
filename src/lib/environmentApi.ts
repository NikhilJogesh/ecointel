// Open-Meteo API service — free, no API key needed
export interface CityConfig {
  id: string;
  name: string;
  country: string;
  lat: number;
  lng: number;
}

export const CITIES: CityConfig[] = [
  { id: "delhi", name: "Delhi", country: "India", lat: 28.6139, lng: 77.209 },
  { id: "beijing", name: "Beijing", country: "China", lat: 39.9042, lng: 116.4074 },
  { id: "london", name: "London", country: "UK", lat: 51.5074, lng: -0.1278 },
  { id: "nyc", name: "New York", country: "USA", lat: 40.7128, lng: -74.006 },
  { id: "tokyo", name: "Tokyo", country: "Japan", lat: 35.6762, lng: 139.6503 },
  { id: "lagos", name: "Lagos", country: "Nigeria", lat: 6.5244, lng: 3.3792 },
  { id: "mumbai", name: "Mumbai", country: "India", lat: 19.076, lng: 72.8777 },
  { id: "saopaulo", name: "São Paulo", country: "Brazil", lat: -23.5505, lng: -46.6333 },
];

export interface AirQualityPoint {
  time: string;
  pm25: number;
  pm10: number;
  no2: number;
  o3: number;
  predicted?: boolean;
}

export interface WeatherPoint {
  time: string;
  temperature: number;
  rainfall: number;
  humidity: number;
  windSpeed: number;
}

export interface CityEnvironmentData {
  city: CityConfig;
  airQuality: AirQualityPoint[];
  weather: WeatherPoint[];
  currentPM25: number;
  currentTemp: number;
  totalRainfall24h: number;
  forestCover: number; // simulated percentage
}

// Simulated forest cover (no free API)
const FOREST_COVER: Record<string, number> = {
  delhi: 12.5, beijing: 23.1, london: 47.3, nyc: 29.8,
  tokyo: 36.7, lagos: 6.8, mumbai: 15.2, saopaulo: 31.4,
};

export async function fetchAirQuality(city: CityConfig): Promise<AirQualityPoint[]> {
  const url = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${city.lat}&longitude=${city.lng}&hourly=pm2_5,pm10,nitrogen_dioxide,ozone&past_days=1&forecast_days=1`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Air quality API failed for ${city.name}`);
  const data = await res.json();
  const hourly = data.hourly;
  if (!hourly) return [];
  
  const now = new Date();
  return hourly.time.map((t: string, i: number) => ({
    time: t,
    pm25: hourly.pm2_5?.[i] ?? 0,
    pm10: hourly.pm10?.[i] ?? 0,
    no2: hourly.nitrogen_dioxide?.[i] ?? 0,
    o3: hourly.ozone?.[i] ?? 0,
    predicted: new Date(t) > now,
  }));
}

export async function fetchWeather(city: CityConfig): Promise<WeatherPoint[]> {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lng}&hourly=temperature_2m,rain,relative_humidity_2m,wind_speed_10m&past_days=1&forecast_days=1`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Weather API failed for ${city.name}`);
  const data = await res.json();
  const hourly = data.hourly;
  if (!hourly) return [];
  
  return hourly.time.map((t: string, i: number) => ({
    time: t,
    temperature: hourly.temperature_2m?.[i] ?? 0,
    rainfall: hourly.rain?.[i] ?? 0,
    humidity: hourly.relative_humidity_2m?.[i] ?? 0,
    windSpeed: hourly.wind_speed_10m?.[i] ?? 0,
  }));
}

export async function fetchCityData(city: CityConfig): Promise<CityEnvironmentData> {
  const [airQuality, weather] = await Promise.all([
    fetchAirQuality(city),
    fetchWeather(city),
  ]);

  const now = new Date();
  const recent = airQuality.filter((p) => new Date(p.time) <= now);
  const currentPM25 = recent.length > 0 ? recent[recent.length - 1].pm25 : 0;

  const recentWeather = weather.filter((p) => new Date(p.time) <= now);
  const currentTemp = recentWeather.length > 0 ? recentWeather[recentWeather.length - 1].temperature : 0;
  
  const last24 = weather.filter((p) => {
    const t = new Date(p.time);
    return t <= now && t >= new Date(now.getTime() - 86400000);
  });
  const totalRainfall24h = last24.reduce((s, p) => s + p.rainfall, 0);

  return {
    city,
    airQuality,
    weather,
    currentPM25,
    currentTemp,
    totalRainfall24h,
    forestCover: FOREST_COVER[city.id] ?? 20,
  };
}

export function getAQICategory(pm25: number) {
  if (pm25 <= 12) return { label: "Good", colorVar: "--env-good", severity: 0 };
  if (pm25 <= 35.4) return { label: "Moderate", colorVar: "--env-moderate", severity: 1 };
  if (pm25 <= 55.4) return { label: "Unhealthy", colorVar: "--env-unhealthy", severity: 2 };
  return { label: "Hazardous", colorVar: "--env-hazardous", severity: 3 };
}

export interface EnvironmentalAlert {
  id: string;
  city: string;
  type: "air_quality" | "rainfall" | "temperature" | "forest";
  severity: "warning" | "critical";
  message: string;
  timestamp: string;
}

export function generateAlerts(data: CityEnvironmentData[]): EnvironmentalAlert[] {
  const alerts: EnvironmentalAlert[] = [];
  const now = new Date().toISOString();

  data.forEach((d) => {
    if (d.currentPM25 > 55) {
      alerts.push({
        id: `${d.city.id}-aq`,
        city: d.city.name,
        type: "air_quality",
        severity: d.currentPM25 > 100 ? "critical" : "warning",
        message: `PM2.5 at ${d.currentPM25.toFixed(1)} µg/m³ — ${d.currentPM25 > 100 ? "hazardous" : "unhealthy"} levels`,
        timestamp: now,
      });
    }
    if (d.totalRainfall24h > 20) {
      alerts.push({
        id: `${d.city.id}-rain`,
        city: d.city.name,
        type: "rainfall",
        severity: d.totalRainfall24h > 50 ? "critical" : "warning",
        message: `Heavy rainfall: ${d.totalRainfall24h.toFixed(1)}mm in 24h`,
        timestamp: now,
      });
    }
    if (d.currentTemp > 40) {
      alerts.push({
        id: `${d.city.id}-temp`,
        city: d.city.name,
        type: "temperature",
        severity: "critical",
        message: `Extreme heat: ${d.currentTemp.toFixed(1)}°C`,
        timestamp: now,
      });
    }
    if (d.forestCover < 10) {
      alerts.push({
        id: `${d.city.id}-forest`,
        city: d.city.name,
        type: "forest",
        severity: "warning",
        message: `Critical forest cover: only ${d.forestCover}%`,
        timestamp: now,
      });
    }
  });

  return alerts.sort((a, b) => (a.severity === "critical" ? -1 : 1) - (b.severity === "critical" ? -1 : 1));
}
