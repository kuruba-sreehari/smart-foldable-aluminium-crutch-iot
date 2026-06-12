const mongoose = require('mongoose');

const NotificationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  type: { 
    type: String, 
    enum: ['info', 'success', 'warning', 'danger'], 
    default: 'info' 
  },
  msg: { type: String, required: true },
  time: { type: Date, default: Date.now, index: true },
  read: { type: Boolean, default: false }
});

module.exports = mongoose.model('Notification', NotificationSchema);
