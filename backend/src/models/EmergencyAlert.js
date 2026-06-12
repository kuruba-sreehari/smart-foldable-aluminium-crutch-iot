const mongoose = require('mongoose');

const LocationSchema = new mongoose.Schema({
  latitude: { type: Number, default: 13.0827 },
  longitude: { type: Number, default: 80.2707 },
  description: { type: String, default: 'Corridor B, Ward 204' }
}, { _id: false });

const EmergencyAlertSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  deviceSerial: { type: String },
  type: { 
    type: String, 
    enum: ['Fall Detected', 'SOS Triggered', 'High Fall Risk', 'Battery Critical'],
    required: true 
  },
  timestamp: { type: Date, default: Date.now, index: true },
  location: { type: LocationSchema, default: () => ({}) },
  resolved: { type: Boolean, default: false, index: true },
  resolvedAt: { type: Date },
  resolvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  severity: { 
    type: String, 
    enum: ['low', 'medium', 'high', 'critical'], 
    default: 'high' 
  }
});

module.exports = mongoose.model('EmergencyAlert', EmergencyAlertSchema);
