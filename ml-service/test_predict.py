import requests
import json

url = "http://localhost:8000/predict"
health_url = "http://localhost:8000/health"

def run_tests():
    print("--- Smart Crutch ML Service Test Client ---")
    
    # 1. Health check
    try:
        res = requests.get(health_url)
        print(f"Health check status: {res.status_code}")
        print(f"Health check output: {res.json()}\n")
    except requests.exceptions.ConnectionError:
        print(f"Error: Could not connect to ML service at {health_url}")
        print("Please make sure the uvicorn server is running: uvicorn app:app --reload --port 8000")
        return

    # 2. Standing Test Payload
    standing_payload = {
        "accX": 0.0,
        "accY": 0.0,
        "accZ": 9.81,
        "gyroX": 0.0,
        "gyroY": 0.0,
        "gyroZ": 0.0,
        "pressure": 25.0,
        "distance": 0.5,
        "temperature": 36.5,
        "pulse": 72.0,
        "battery": 85.0
    }
    
    print("Sending Standing test payload...")
    res = requests.post(url, json=standing_payload)
    print(f"Response Code: {res.status_code}")
    print(f"Prediction Output: {json.dumps(res.json(), indent=2)}\n")

    # 3. Fall Test Payload
    fall_payload = {
        "accX": 8.5,
        "accY": -9.2,
        "accZ": 24.2,
        "gyroX": 11.4,
        "gyroY": -8.6,
        "gyroZ": 9.5,
        "pressure": 1.5,
        "distance": 110.0,
        "temperature": 36.6,
        "pulse": 118.0,
        "battery": 85.0
    }
    
    print("Sending Fall impact test payload...")
    res = requests.post(url, json=fall_payload)
    print(f"Response Code: {res.status_code}")
    print(f"Prediction Output: {json.dumps(res.json(), indent=2)}\n")

if __name__ == '__main__':
    run_tests()
