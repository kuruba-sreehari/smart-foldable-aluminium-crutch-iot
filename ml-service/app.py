import os
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import joblib
import pandas as pd
import numpy as np

app = FastAPI(
    title="Smart Crutch ML Analytics Service",
    description="FastAPI service serving a Random Forest classifier for patient activity recognition and fall detection",
    version="1.0.0"
)

# 1. Load the pre-trained model on startup
model_path = os.path.join(os.path.dirname(__file__), "../backend/activity_rf_model.pkl")

# Try loading from local path if not found (useful for standalone Docker containers)
if not os.path.exists(model_path):
    model_path = os.path.join(os.path.dirname(__file__), "activity_rf_model.pkl")

model = None
if os.path.exists(model_path):
    try:
        model = joblib.load(model_path)
        print(f"Successfully loaded Random Forest model from {model_path}")
    except Exception as e:
        print(f"Error loading model: {e}")
else:
    print(f"Warning: Model file not found at {model_path}. Predict requests will fail.")


# 2. Pydantic request schema
class TelemetryInput(BaseModel):
    accX: float
    accY: float
    accZ: float
    gyroX: float
    gyroY: float
    gyroZ: float
    pressure: float
    distance: float
    temperature: float
    pulse: float
    battery: float

    model_config = {
        "json_schema_extra": {
            "example": {
                "accX": 0.02,
                "accY": -0.05,
                "accZ": 9.81,
                "gyroX": 0.1,
                "gyroY": -0.2,
                "gyroZ": 0.5,
                "pressure": 45.0,
                "distance": 12.0,
                "temperature": 36.6,
                "pulse": 78.0,
                "battery": 74.0
            }
        }
    }


# 3. Predict Endpoint
@app.post("/predict")
def predict_activity(data: TelemetryInput):
    global model
    if model is None:
        # Re-attempt loading in case it was created after startup
        if os.path.exists(model_path):
            try:
                model = joblib.load(model_path)
            except Exception as e:
                raise HTTPException(status_code=500, detail=f"Model exists but failed to load: {e}")
        else:
            raise HTTPException(status_code=503, detail="Machine Learning model model file is missing on server")

    try:
        # Create DataFrame to keep feature names consistent with training dataset
        input_df = pd.DataFrame([{
            'accX': data.accX,
            'accY': data.accY,
            'accZ': data.accZ,
            'gyroX': data.gyroX,
            'gyroY': data.gyroY,
            'gyroZ': data.gyroZ,
            'pressure': data.pressure,
            'distance': data.distance,
            'temperature': data.temperature,
            'pulse': data.pulse,
            'battery': data.battery
        }])

        # Get class prediction
        predicted_activity = model.predict(input_df)[0]

        # Get class probabilities
        probabilities = model.predict_proba(input_df)[0]
        classes = model.classes_

        # Calculate confidence
        predicted_index = np.where(classes == predicted_activity)[0][0]
        confidence = int(round(probabilities[predicted_index] * 100))

        # Calculate fall risk (specifically probability of class "Fall")
        fall_index = np.where(classes == 'Fall')[0]
        fall_risk = int(round(probabilities[fall_index[0]] * 100)) if len(fall_index) > 0 else 0

        return {
            "activity": str(predicted_activity),
            "confidence": confidence,
            "fallRisk": fall_risk
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction error: {str(e)}")


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "model_loaded": model is not None
    }
