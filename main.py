from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List
from datetime import datetime, timedelta
import numpy as np
import joblib

app = FastAPI(title="Air Quality ML Prediction API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["POST", "OPTIONS"],
    allow_headers=["*"],
)

class SensorData(BaseModel):
    timestamp: str
    pm25_t: float
    pm25_t_minus_1: float
    pm25_t_minus_2: float
    pm25_t_minus_3: float

class PredictionPoint(BaseModel):
    timestamp: str
    value: float

class PredictionResponse(BaseModel):
    predictions: List[PredictionPoint]

try:
    model = joblib.load("pm25_pipeline_model.joblib")
except Exception as e:
    print(f"Warning: Could not load model: {e}")
    print("Falling back to a mock model for demonstration if training hasn't occurred.")
    from sklearn.linear_model import LinearRegression
    model = LinearRegression()
    # mock train
    X_train_mock = np.random.rand(10, 4) * 100 
    y_train_mock = np.random.rand(10, 12) * 100 
    model.fit(X_train_mock, y_train_mock)

@app.post("/predict", response_model=List[PredictionPoint])
async def predict_pm25(data: SensorData):
    try:
        features = np.array([[
            data.pm25_t,
            data.pm25_t_minus_1,
            data.pm25_t_minus_2,
            data.pm25_t_minus_3
        ]])
        
        predicted_values = model.predict(features)[0]
        base_time = datetime.fromisoformat(data.timestamp.replace("Z", "+00:00"))
        
        results = []
        for i in range(12):
            hour_offset = i + 1
            pred_time = base_time + timedelta(hours=hour_offset)
            safe_value = max(0.0, float(predicted_values[i]))
            
            results.append(PredictionPoint(
                timestamp=pred_time.isoformat(),
                value=round(safe_value, 2)
            ))
            
        return results

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
