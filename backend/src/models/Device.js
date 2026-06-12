const mongoose = require('mongoose');

const BatteryInfoSchema = new mongoose.Schema({
  current: { type: Number, default: 100, min: 0, max: 100 },
  health: { type: Number, default: 100, min: 0, max: 100 },
  cycles: { type: Number, default: 0 },
  voltage: { type: Number, default: 4.2 }
}, { _id: false });

const CalibrationInfoSchema = new mongoose.Schema({
  lastDate: { type: Date, default: Date.now },
  status: { type: String, enum: ['calibrated', 'uncalibrated', 'calibrating'], default: 'calibrated' }
}, { _id: false });

const ConnectionInfoSchema = new mongoose.Schema({
  type: { type: String, default: 'WiFi' },
  signal: { type: Number, default: -50 }, // RSSI value
  ssid: { type: String, default: 'CrutchIQ-Secure' }
}, { _id: false });

const DeviceSchema = new mongoose.Schema({
  model: { type: String, default: 'CrutchIQ X1 Pro' },
  serial: { type: String, required: true, unique: true, index: true },
  firmware: { type: String, default: 'v2.1.3' },
  latestFirmware: { type: String, default: 'v2.1.4' },
  bluetooth: { type: String, default: '5.2' },
  wifi: { type: String, default: 'IEEE 802.11ac' },
  sensors: { 
    type: [String], 
    default: ['IMU-6DOF', 'Pressure Array', 'IR Distance', 'Temp/Humidity', 'PPG Pulse', 'GPS L1/L2'] 
  },
  battery: { type: BatteryInfoSchema, default: () => ({}) },
  calibration: { type: CalibrationInfoSchema, default: () => ({}) },
  connection: { type: ConnectionInfoSchema, default: () => ({}) },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  status: { type: String, enum: ['connected', 'disconnected', 'error'], default: 'connected' }
});

module.exports = mongoose.model('Device', DeviceSchema);
