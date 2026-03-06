export interface SensorData {
  timestamp: string;
  pm25_t: number;
  pm25_t_minus_1: number;
  pm25_t_minus_2: number;
  pm25_t_minus_3: number;
}

export interface PredictionPoint {
  timestamp: string;
  value: number;
}

// Ensure this matches where your backend is deployed
export const BACKEND_URL = "http://localhost:8000";

export async function fetchPredictions(sensorData: SensorData): Promise<PredictionPoint[]> {
  const res = await fetch(`${BACKEND_URL}/predict`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(sensorData)
  });
  
  if (!res.ok) {
    throw new Error("Failed to fetch predictions from the backend");
  }
  
  return res.json();
}
