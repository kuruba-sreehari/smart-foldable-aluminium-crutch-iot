const EmergencyAlert = require('../models/EmergencyAlert');
const User = require('../models/User');
const Notification = require('../models/Notification');
const NotificationLog = require('../models/NotificationLog');
const gateway = require('./notificationGateway');
const logger = require('../config/logger');

// Dynamically import socket service to avoid circular dependencies
let socketService;
const getSocketService = () => {
  if (!socketService) {
    socketService = require('./socketService');
  }
  return socketService;
};

/**
 * Handle a fall or SOS trigger pipeline.
 * Creates records, sends notifications to caregivers and emergency contacts, logs dispatches.
 */
const triggerEmergencyAlert = async (userId, type, locationData = {}) => {
  try {
    logger.warn(`Emergency alert triggered: ${type} for user: ${userId}`);

    // 1. Fetch patient details
    const patient = await User.findById(userId);
    if (!patient) {
      throw new Error(`Patient user not found: ${userId}`);
    }

    // Default coordinates and location text
    const location = {
      latitude: locationData.latitude || 13.0827,
      longitude: locationData.longitude || 80.2707,
      description: locationData.description || 'Corridor B, Ward 204'
    };

    // Determine severity
    let severity = 'high';
    if (type === 'SOS Triggered') severity = 'critical';
    else if (type === 'Fall Detected') severity = 'high';
    else if (type === 'Battery Critical') severity = 'low';

    // 2. Create emergency alert database record
    const alert = await EmergencyAlert.create({
      userId,
      type,
      location,
      severity,
      resolved: false
    });

    // Create a notification for the patient's profile feed
    await Notification.create({
      userId,
      type: severity === 'critical' ? 'danger' : severity === 'high' ? 'danger' : 'warning',
      msg: `${type} at ${location.description}`,
      read: false
    });

    const alertMsg = `ALERT: CrutchIQ ${type} registered for patient ${patient.name} (ID: ${patient.patientId || 'N/A'}) at ${location.description}. Coords: ${location.latitude}, ${location.longitude}. Please check immediately.`;

    // 3. Notify Emergency Contacts (directly stored on the Patient record)
    if (patient.emergencyContacts && patient.emergencyContacts.length > 0) {
      for (const contact of patient.emergencyContacts) {
        if (contact.phone) {
          // Send SMS
          const smsStatus = await gateway.sendSMS(contact.name, contact.phone, alertMsg);
          await NotificationLog.create({
            userId,
            alertId: alert._id,
            recipientName: contact.name,
            recipientContact: contact.phone,
            channel: 'sms',
            status: smsStatus,
            message: alertMsg
          });

          // Send WhatsApp (Simulated future integration)
          const waStatus = await gateway.sendWhatsApp(contact.name, contact.phone, alertMsg);
          await NotificationLog.create({
            userId,
            alertId: alert._id,
            recipientName: contact.name,
            recipientContact: contact.phone,
            channel: 'whatsapp',
            status: waStatus,
            message: alertMsg
          });
        }
      }
    }

    // 4. Notify Caregivers (users connected in database)
    const caregivers = await User.find({ _id: { $in: patient.assignedCaregivers } });
    for (const caregiver of caregivers) {
      // Send Email
      if (caregiver.email) {
        const emailStatus = await gateway.sendEmail(caregiver.name, caregiver.email, alertMsg);
        await NotificationLog.create({
          userId,
          alertId: alert._id,
          recipientName: caregiver.name,
          recipientContact: caregiver.email,
          channel: 'email',
          status: emailStatus,
          message: alertMsg
        });
      }

      // Send SMS
      if (caregiver.phone) {
        const smsStatus = await gateway.sendSMS(caregiver.name, caregiver.phone, alertMsg);
        await NotificationLog.create({
          userId,
          alertId: alert._id,
          recipientName: caregiver.name,
          recipientContact: caregiver.phone,
          channel: 'sms',
          status: smsStatus,
          message: alertMsg
        });
      }
    }

    // 5. Broadcast in Real-Time via Socket.IO
    const ioService = getSocketService();
    if (ioService) {
      ioService.broadcastEmergencyAlert(userId, alert);
      // Trigger a separate notification count sync
      const unreadCount = await Notification.countDocuments({ userId, read: false });
      ioService.sendNotificationUpdate(userId, { unreadCount });
    }

    return alert;
  } catch (error) {
    logger.error('Error executing triggerEmergencyAlert pipeline: ', error);
    throw error;
  }
};

module.exports = {
  triggerEmergencyAlert
};
