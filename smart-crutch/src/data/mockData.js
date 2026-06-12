// === MOCK SENSOR DATA ===
export const generateSensorReading = () => ({
  accel: {
    x: +(Math.random() * 2 - 1).toFixed(3),
    y: +(Math.random() * 2 - 1).toFixed(3),
    z: +(9.8 + Math.random() * 0.4 - 0.2).toFixed(3),
  },
  gyro: {
    x: +(Math.random() * 10 - 5).toFixed(2),
    y: +(Math.random() * 10 - 5).toFixed(2),
    z: +(Math.random() * 10 - 5).toFixed(2),
  },
  pressure: +(Math.random() * 80 + 20).toFixed(1),
  distance: +(Math.random() * 120 + 5).toFixed(1),
  temperature: +(Math.random() * 2 + 35).toFixed(1),
  pulse: Math.floor(Math.random() * 30 + 65),
  battery: Math.floor(Math.random() * 5 + 72),
  fallDetected: Math.random() < 0.03,
})

export const generateTimeSeriesData = (points = 20) => {
  const now = Date.now()
  return Array.from({ length: points }, (_, i) => ({
    time: new Date(now - (points - i) * 3000).toLocaleTimeString(),
    pressure: +(Math.random() * 60 + 40).toFixed(1),
    pulse: Math.floor(Math.random() * 25 + 65),
    accelMag: +(Math.random() * 2 + 8).toFixed(2),
    gyroMag: +(Math.random() * 8 + 2).toFixed(2),
    temperature: +(Math.random() * 1.5 + 35.5).toFixed(1),
  }))
}

export const rehabWeeklyData = [
  { day: 'Mon', steps: 1200, score: 62, distance: 0.9 },
  { day: 'Tue', steps: 1450, score: 67, distance: 1.1 },
  { day: 'Wed', steps: 980,  score: 58, distance: 0.7 },
  { day: 'Thu', steps: 1780, score: 74, distance: 1.4 },
  { day: 'Fri', steps: 2100, score: 81, distance: 1.7 },
  { day: 'Sat', steps: 2350, score: 85, distance: 1.9 },
  { day: 'Sun', steps: 1950, score: 79, distance: 1.6 },
]

export const rehabMonthlyData = Array.from({ length: 30 }, (_, i) => ({
  day: `Day ${i + 1}`,
  score: Math.min(95, 45 + i * 1.5 + Math.random() * 8 - 4),
  steps: Math.min(5000, 800 + i * 80 + Math.floor(Math.random() * 200 - 100)),
}))

export const activityPieData = [
  { name: 'Walking', value: 42, color: '#00b4ff' },
  { name: 'Standing', value: 28, color: '#00ffaa' },
  { name: 'Sitting', value: 22, color: '#ff6b35' },
  { name: 'Resting', value: 8, color: '#a855f7' },
]

export const mlPredictions = [
  { time: '08:00', activity: 'Standing', confidence: 94, fallRisk: 12 },
  { time: '08:15', activity: 'Walking', confidence: 97, fallRisk: 18 },
  { time: '08:30', activity: 'Walking', confidence: 91, fallRisk: 22 },
  { time: '08:45', activity: 'Sitting', confidence: 98, fallRisk: 5 },
  { time: '09:00', activity: 'Standing', confidence: 88, fallRisk: 14 },
  { time: '09:15', activity: 'Walking', confidence: 95, fallRisk: 20 },
  { time: '09:30', activity: 'Standing', confidence: 92, fallRisk: 11 },
  { time: '09:45', activity: 'Resting', confidence: 99, fallRisk: 3 },
]

export const emergencyHistory = [
  { id: 1, type: 'Fall Detected', time: '2024-02-14 09:23', location: 'Corridor B', resolved: true, severity: 'high' },
  { id: 2, type: 'SOS Triggered', time: '2024-02-10 14:55', location: 'Room 204', resolved: true, severity: 'critical' },
  { id: 3, type: 'High Fall Risk', time: '2024-02-08 11:12', location: 'Physiotherapy', resolved: true, severity: 'medium' },
  { id: 4, type: 'Battery Critical', time: '2024-02-06 16:40', location: 'Waiting Area', resolved: true, severity: 'low' },
]

export const gpsRouteHistory = [
  { date: '2024-02-14', distance: '1.2 km', duration: '24 min', steps: 1580 },
  { date: '2024-02-13', distance: '0.9 km', duration: '18 min', steps: 1180 },
  { date: '2024-02-12', distance: '1.5 km', duration: '30 min', steps: 1980 },
  { date: '2024-02-11', distance: '0.6 km', duration: '12 min', steps: 790 },
]

export const deviceInfo = {
  model: 'CrutchIQ X1 Pro',
  serial: 'CIQ-2024-A-00187',
  firmware: 'v2.1.3',
  latestFirmware: 'v2.1.4',
  bluetooth: '5.2',
  wifi: 'IEEE 802.11ac',
  sensors: ['IMU-6DOF', 'Pressure Array', 'IR Distance', 'Temp/Humidity', 'PPG Pulse', 'GPS L1/L2'],
  battery: { current: 74, health: 92, cycles: 47, voltage: 3.82 },
  calibration: { lastDate: '2024-02-10', status: 'calibrated' },
  connection: { type: 'WiFi', signal: -62, ssid: 'Apollo-IoT-Secure' },
}

export const patientVitals = {
  heartRate: 78,
  bloodPressure: '118/76',
  oxygenSat: 98,
  temperature: 36.6,
  painScore: 3,
  mobilityScore: 72,
}
