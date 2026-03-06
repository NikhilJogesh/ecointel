// Simulated PM2.5 data for multiple cities
export interface PM25DataPoint {
  time: string; // ISO string or HH:mm
  value: number;
  predicted?: boolean;
}

export interface CityData {
  id: string;
  name: string;
  country: string;
  lat: number;
  lng: number;
  currentPM25: number;
  data: PM25DataPoint[];
}

function generateHistorical(baseValue: number, hours: number): PM25DataPoint[] {
  const points: PM25DataPoint[] = [];
  const now = new Date();
  for (let i = hours; i >= 0; i--) {
    const t = new Date(now.getTime() - i * 3600000);
    const hourFactor = Math.sin((t.getHours() - 6) * Math.PI / 12) * 15;
    const noise = (Math.random() - 0.5) * 12;
    const value = Math.max(2, baseValue + hourFactor + noise);
    points.push({
      time: t.toISOString(),
      value: Math.round(value * 10) / 10,
      predicted: false,
    });
  }
  return points;
}

function generatePrediction(lastValue: number, hours: number, startTime: Date): PM25DataPoint[] {
  const points: PM25DataPoint[] = [];
  let current = lastValue;
  for (let i = 1; i <= hours; i++) {
    const t = new Date(startTime.getTime() + i * 3600000);
    const hourFactor = Math.sin((t.getHours() - 6) * Math.PI / 12) * 10;
    const drift = (Math.random() - 0.5) * 8;
    current = Math.max(2, current + drift * 0.3 + hourFactor * 0.1);
    points.push({
      time: t.toISOString(),
      value: Math.round(current * 10) / 10,
      predicted: true,
    });
  }
  return points;
}

export const cities: CityData[] = [
  { id: "delhi", name: "Delhi", country: "India", lat: 28.6, lng: 77.2, currentPM25: 0, data: [] },
  { id: "beijing", name: "Beijing", country: "China", lat: 39.9, lng: 116.4, currentPM25: 0, data: [] },
  { id: "london", name: "London", country: "UK", lat: 51.5, lng: -0.12, currentPM25: 0, data: [] },
  { id: "nyc", name: "New York", country: "USA", lat: 40.7, lng: -74.0, currentPM25: 0, data: [] },
  { id: "tokyo", name: "Tokyo", country: "Japan", lat: 35.7, lng: 139.7, currentPM25: 0, data: [] },
  { id: "lagos", name: "Lagos", country: "Nigeria", lat: 6.5, lng: 3.4, currentPM25: 0, data: [] },
];

const baseLevels: Record<string, number> = {
  delhi: 85,
  beijing: 65,
  london: 18,
  nyc: 22,
  tokyo: 25,
  lagos: 55,
};

export function getCityDataWithPredictions(predictionHours: 6 | 12 = 6): CityData[] {
  return cities.map((city) => {
    const base = baseLevels[city.id] ?? 30;
    const historical = generateHistorical(base, 24);
    const lastPoint = historical[historical.length - 1];
    const predictions = generatePrediction(lastPoint.value, predictionHours, new Date(lastPoint.time));
    const allData = [...historical, ...predictions];
    return {
      ...city,
      currentPM25: lastPoint.value,
      data: allData,
    };
  });
}

export function getAQICategory(pm25: number): { label: string; colorVar: string } {
  if (pm25 <= 12) return { label: "Good", colorVar: "--env-good" };
  if (pm25 <= 35.4) return { label: "Moderate", colorVar: "--env-moderate" };
  if (pm25 <= 55.4) return { label: "Unhealthy (Sensitive)", colorVar: "--env-unhealthy" };
  return { label: "Hazardous", colorVar: "--env-hazardous" };
}
