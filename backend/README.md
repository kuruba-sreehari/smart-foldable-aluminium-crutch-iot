# CrutchIQ Smart IoT Mobility Platform Backend

This is the production-ready Node.js, Express, MongoDB, and Socket.IO backend for the **CrutchIQ** Smart Axillary Crutch rehabilitation platform.

---

## Technical Stack & Features

- **Express.js API Router**: Fully structured REST routes for user authentication, profiles, device pairings, calibrations, GPS routes, telemetry logs, notifications, and rehab goals.
- **Mongoose Database Schemas**: Schema validation and indexing for patient demographics, telemetry logs, emergency histories, AI predictions, and notification dispatches.
- **JWT & RBAC Security**: Secures endpoints with JSON Web Tokens and enforces Role-Based Access Control (Patient, Caregiver, Doctor, Admin).
- **Socket.IO Real-time Synchronization**: Broadcasts live IMU accelerometer/gyroscope streams, pressure magnitudes, and dispatches instant fall or SOS alerts.
- **ML Integration Service client (`backend/src/ml/`)**: Forwards telemetry records to external Python/Google Colab models with local mock algorithm fallbacks on network error.
- **Notification Gateway Service**: Dispatches emergency SMS, Email, and WhatsApp updates to mapped caregivers and emergency contacts, registering delivery logs.
- **Auto Database Seeding**: Pre-populates the database with demographic details for Arjun Sharma (`arjun@apollo.in` / `demo1234`), active devices, and 30-day logs.
- **Swagger Documentation**: Interactive documentation hosted locally via Swagger UI.
- **Postman Collection**: Pre-configured JSON file matching all route schemas.
- **Docker Support**: Containerized configuration files supporting fast orchestrations.

---

## Local Setup & Installation

### Prerequisites
- Node.js (v18+)
- MongoDB (running locally on `mongodb://localhost:27017/crutchiq` or configured via `.env`)

### Steps

1. **Install Dependencies**
   Navigate to the backend folder and install the packages:
   ```bash
   cd backend
   npm install
   ```

2. **Configure Environment Variables**
   Create a `.env` file based on `.env.example`:
   ```bash
   cp .env.example .env
   ```
   *(The default parameters in `.env` are configured to connect to your local MongoDB server).*

3. **Seed the Database**
   Populate MongoDB with default patient profiles, device pairings, and logs:
   ```bash
   npm run seed
   ```
   *(This creates the user **arjun@apollo.in** / **demo1234** matching your frontend credentials).*

4. **Start the Development Server**
   Start the Node server with hot-reload enabled:
   ```bash
   npm run dev
   ```
   The backend listener will start on port `5000` (`http://localhost:5000`).

---

## API & WebSockets Documentation

### Interactive Swagger Docs
Once the server is running, visit **`http://localhost:5000/api-docs`** in your browser to inspect and interact with the REST endpoints.

### Postman Integration
Import `backend/postman_collection.json` directly into Postman. 
1. The login endpoint will automatically save the token to your environment.
2. Subsequent requests will include the `Authorization: Bearer <token>` header.

### WebSockets Events Reference
Connect your client socket to `ws://localhost:5000`. Pass the JWT token under auth query params.

- **Join room**: Emit `subscribeToPatient` passing the patient's User ObjectId.
- **Live telemetry updates**: Listen for the `telemetry` event to receive stream data:
  ```json
  {
    "time": "12:05:31 PM",
    "pressure": 48.2,
    "pulse": 76,
    "accelMag": 9.82,
    "gyroMag": 2.45,
    "temperature": 36.6,
    "battery": 74,
    "prediction": { "activity": "Walking", "confidence": 94, "fallRisk": 18 }
  }
  ```
- **Real-Time Emergencies**: Listen for the `emergencyAlert` event:
  ```json
  {
    "userId": "UserObjectId",
    "type": "Fall Detected",
    "location": { "latitude": 13.0827, "longitude": 80.2707, "description": "Corridor B" },
    "severity": "high",
    "resolved": false
  }
  ```

---

## Running with Docker Compose

To launch the backend API and MongoDB services in isolated containers:

```bash
cd backend
docker-compose up --build
```

- MongoDB will list on `localhost:27017`
- Express API will run on `http://localhost:5000`
- Seed the docker MongoDB instance:
  ```bash
  docker exec -it crutchiq-backend-api npm run seed
  ```
