const mongoose = require('mongoose');

const TelemetrySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  deviceSerial: { type: String, required: true, index: true },
  timestamp: { type: Date, default: Date.now, index: true },
  accel: {
    x: { type: Number, required: true },
    y: { type: Number, required: true },
    z: { type: Number, required: true }
  },
  gyro: {
    x: { type: Number, required: true },
    y: { type: Number, required: true },
    z: { type: Number, required: true }
  },
  pressure: { type: Number, required: true }, // force load in Newtons
  distance: { type: Number, required: true }, // height/distance from ground in cm
  temperature: { type: Number, required: true }, // patient skin/sensor temperature in C
  pulse: { type: Number, required: true }, // patient heart rate in bpm
  battery: { type: Number, default: 100 },
  fallDetected: { type: Boolean, default: false }
});

module.exports = mongoose.model('Telemetry', TelemetrySchema);
