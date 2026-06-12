const mongoose = require('mongoose');

const NotificationLogSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  alertId: { type: mongoose.Schema.Types.ObjectId, ref: 'EmergencyAlert', index: true },
  recipientName: { type: String, required: true },
  recipientContact: { type: String, required: true },
  channel: { 
    type: String, 
    enum: ['email', 'sms', 'whatsapp'], 
    required: true 
  },
  status: { 
    type: String, 
    enum: ['sent', 'failed', 'pending'], 
    default: 'sent' 
  },
  message: { type: String, required: true },
  timestamp: { type: Date, default: Date.now, index: true }
});

module.exports = mongoose.model('NotificationLog', NotificationLogSchema);
