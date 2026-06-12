require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Device = require('../models/Device');
const Telemetry = require('../models/Telemetry');
const EmergencyAlert = require('../models/EmergencyAlert');
const Rehabilitation = require('../models/Rehabilitation');
const MLPrediction = require('../models/MLPrediction');
const Notification = require('../models/Notification');
const NotificationLog = require('../models/NotificationLog');
const logger = require('../config/logger');

const seedData = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/crutchiq';
    logger.info(`Connecting to database for seeding: ${mongoUri}`);
    await mongoose.connect(mongoUri);

    // 1. Clear Existing Data
    logger.info('Clearing database collections...');
    await User.deleteMany({});
    await Device.deleteMany({});
    await Telemetry.deleteMany({});
    await EmergencyAlert.deleteMany({});
    await Rehabilitation.deleteMany({});
    await MLPrediction.deleteMany({});
    await Notification.deleteMany({});
    await NotificationLog.deleteMany({});

    // 2. Create Users
    logger.info('Creating User profiles...');
    
    // Default Doctor
    const doctorUser = await User.create({
      name: 'Dr. Priya Nair',
      email: 'priya@apollo.in',
      password: 'demo1234',
      role: 'doctor',
      phone: '+91 98400 12345',
      hospital: 'Apollo Hospitals, Chennai'
    });

    // Default Caregiver
    const caregiverUser = await User.create({
      name: 'Riya Sharma',
      email: 'riya@apollo.in',
      password: 'demo1234',
      role: 'caregiver',
      phone: '+91 98400 67890'
    });

    // Default Admin
    const adminUser = await User.create({
      name: 'System Administrator',
      email: 'admin@apollo.in',
      password: 'demo1234',
      role: 'admin'
    });

    // Default Patient Arjun Sharma
    const patientUser = new User({
      name: 'Arjun Sharma',
      email: 'arjun@apollo.in',
      password: 'demo1234', // Pre-save hook hashes it automatically
      role: 'patient',
      age: 45,
      patientId: 'PT-2024-0187', // explicit to match frontend exactly
      condition: 'Post-Hip Replacement',
      doctor: 'Dr. Priya Nair',
      hospital: 'Apollo Hospitals, Chennai',
      recoveryGoal: 'Walk 5km daily',
      emergencyContacts: [
        { name: 'Dr. Priya Nair', role: 'Primary Physician', phone: '+91 98400 12345', available: true },
        { name: 'Riya Sharma', role: 'Emergency Contact (Daughter)', phone: '+91 98400 67890', available: true },
        { name: 'Apollo Emergency', role: 'Hospital Emergency', phone: '044-2829 0200', available: true },
        { name: 'National Emergency', role: 'Ambulance', phone: '108', available: true }
      ],
      assignedCaregivers: [caregiverUser._id],
      assignedDoctor: doctorUser._id
    });
    await patientUser.save();

    logger.info('Created roles: patient, caregiver, doctor, admin.');

    // 3. Create Device
    logger.info('Creating Device records...');
    const device = await Device.create({
      model: 'CrutchIQ X1 Pro',
      serial: 'CIQ-2024-A-00187',
      firmware: 'v2.1.3',
      latestFirmware: 'v2.1.4',
      bluetooth: '5.2',
      wifi: 'IEEE 802.11ac',
      sensors: ['IMU-6DOF', 'Pressure Array', 'IR Distance', 'Temp/Humidity', 'PPG Pulse', 'GPS L1/L2'],
      battery: { current: 74, health: 92, cycles: 47, voltage: 3.82 },
      calibration: { lastDate: new Date(Date.now() - 3 * 24 * 3600 * 1000), status: 'calibrated' },
      connection: { type: 'WiFi', signal: -62, ssid: 'Apollo-IoT-Secure' },
      assignedTo: patientUser._id,
      status: 'connected'
    });

    // 4. Create Historical Telemetry (Live sensor feed chart support)
    logger.info('Creating Telemetry data logs...');
    const now = Date.now();
    const telemetryEntries = [];
    for (let i = 0; i < 25; i++) {
      telemetryEntries.push({
        userId: patientUser._id,
        deviceSerial: device.serial,
        timestamp: new Date(now - (25 - i) * 10000), // spread every 10 seconds
        accel: {
          x: +(Math.random() * 0.4 - 0.2).toFixed(3),
          y: +(Math.random() * 0.4 - 0.2).toFixed(3),
          z: +(9.8 + Math.random() * 0.2 - 0.1).toFixed(3)
        },
        gyro: {
          x: +(Math.random() * 2 - 1).toFixed(2),
          y: +(Math.random() * 2 - 1).toFixed(2),
          z: +(Math.random() * 2 - 1).toFixed(2)
        },
        pressure: +(Math.random() * 30 + 40).toFixed(1),
        distance: +(Math.random() * 10 + 10).toFixed(1),
        temperature: +(36.0 + Math.random() * 0.8).toFixed(1),
        pulse: Math.floor(Math.random() * 15 + 70),
        battery: 74,
        fallDetected: false
      });
    }
    await Telemetry.insertMany(telemetryEntries);

    // 5. Create 30-Day Rehabilitation logs
    logger.info('Creating 30-day Rehabilitation history logs...');
    const rehabEntries = [];
    const baseDate = new Date();
    baseDate.setDate(baseDate.getDate() - 30);

    for (let i = 0; i < 30; i++) {
      const logDate = new Date(baseDate);
      logDate.setDate(logDate.getDate() + i);
      const dateStr = logDate.toISOString().split('T')[0];

      // Simulated rehabilitation progression
      const steps = Math.min(5000, 800 + i * 80 + Math.floor(Math.random() * 200 - 100));
      const score = Math.min(95, Math.round(45 + i * 1.5 + Math.random() * 8 - 4));
      const distance = +(steps * 0.0007).toFixed(2); // ~0.7 meters per step
      const activeTime = Math.round(steps / 60) + 5; // ~60 steps per minute
      const caloriesBurned = Math.round(steps * 0.05);

      rehabEntries.push({
        userId: patientUser._id,
        date: dateStr,
        steps,
        distance,
        activeTime,
        caloriesBurned,
        score,
        dailyGoals: [
          { task: 'Morning stretching routine', done: i > 5, time: '07:30' },
          { task: 'Walk 500 steps in corridor', done: i > 3, time: '09:15' },
          { task: 'Physiotherapy session', done: i > 2, time: '11:00' },
          { task: 'Balance exercises (10 min)', done: i > 10, time: '14:00' },
          { task: 'Evening walk 800 steps', done: i > 8, time: '17:30' }
        ],
        activitiesDistribution: {
          walking: Math.min(60, 20 + i * 1.2),
          standing: Math.max(10, 40 - i * 0.5),
          sitting: Math.max(10, 30 - i * 0.4),
          resting: 10
        }
      });
    }
    await Rehabilitation.insertMany(rehabEntries);

    // 6. Create Emergency Alerts History
    logger.info('Creating Emergency History alerts...');
    const alert1 = await EmergencyAlert.create({
      userId: patientUser._id,
      deviceSerial: device.serial,
      type: 'Fall Detected',
      timestamp: new Date(now - 1 * 24 * 3600 * 1000), // 1 day ago
      location: { latitude: 13.0827, longitude: 80.2707, description: 'Corridor B' },
      resolved: true,
      resolvedAt: new Date(now - 23.9 * 24 * 3600 * 1000),
      resolvedBy: caregiverUser._id,
      severity: 'high'
    });

    const alert2 = await EmergencyAlert.create({
      userId: patientUser._id,
      deviceSerial: device.serial,
      type: 'SOS Triggered',
      timestamp: new Date(now - 5 * 24 * 3600 * 1000), // 5 days ago
      location: { latitude: 13.0829, longitude: 80.2709, description: 'Room 204' },
      resolved: true,
      resolvedAt: new Date(now - 4.95 * 24 * 3600 * 1000),
      resolvedBy: doctorUser._id,
      severity: 'critical'
    });

    const alert3 = await EmergencyAlert.create({
      userId: patientUser._id,
      deviceSerial: device.serial,
      type: 'High Fall Risk',
      timestamp: new Date(now - 7 * 24 * 3600 * 1000), // 7 days ago
      location: { latitude: 13.0825, longitude: 80.2705, description: 'Physiotherapy' },
      resolved: true,
      resolvedAt: new Date(now - 6.9 * 24 * 3600 * 1000),
      resolvedBy: doctorUser._id,
      severity: 'medium'
    });

    const alert4 = await EmergencyAlert.create({
      userId: patientUser._id,
      deviceSerial: device.serial,
      type: 'Battery Critical',
      timestamp: new Date(now - 9 * 24 * 3600 * 1000), // 9 days ago
      location: { latitude: 13.0826, longitude: 80.2706, description: 'Waiting Area' },
      resolved: true,
      resolvedAt: new Date(now - 8.98 * 24 * 3600 * 1000),
      resolvedBy: caregiverUser._id,
      severity: 'low'
    });

    // Seed Notification Logs matching dispatch channels
    await NotificationLog.create({
      userId: patientUser._id,
      alertId: alert1._id,
      recipientName: 'Riya Sharma',
      recipientContact: '+91 98400 67890',
      channel: 'sms',
      status: 'sent',
      message: 'ALERT: CrutchIQ Fall Detected registered for Arjun Sharma at Corridor B.'
    });

    await NotificationLog.create({
      userId: patientUser._id,
      alertId: alert2._id,
      recipientName: 'Dr. Priya Nair',
      recipientContact: 'priya@apollo.in',
      channel: 'email',
      status: 'sent',
      message: 'ALERT: CrutchIQ SOS Triggered registered for Arjun Sharma at Room 204.'
    });

    // 7. Create ML Predictions Logs
    logger.info('Creating ML predictions logs...');
    const predictions = [
      { time: '08:00', activity: 'Standing', confidence: 94, fallRisk: 12 },
      { time: '08:15', activity: 'Walking', confidence: 97, fallRisk: 18 },
      { time: '08:30', activity: 'Walking', confidence: 91, fallRisk: 22 },
      { time: '08:45', activity: 'Sitting', confidence: 98, fallRisk: 5 },
      { time: '09:00', activity: 'Standing', confidence: 88, fallRisk: 14 },
      { time: '09:15', activity: 'Walking', confidence: 95, fallRisk: 20 },
      { time: '09:30', activity: 'Standing', confidence: 92, fallRisk: 11 },
      { time: '09:45', activity: 'Resting', confidence: 99, fallRisk: 3 },
    ];
    const mlEntries = predictions.map((p, idx) => {
      const predTime = new Date(now - (8 - idx) * 15 * 60 * 1000);
      return {
        userId: patientUser._id,
        timestamp: predTime,
        activity: p.activity,
        confidence: p.confidence,
        fallRisk: p.fallRisk
      };
    });
    await MLPrediction.insertMany(mlEntries);

    // 8. Create Notifications
    logger.info('Creating Notifications list...');
    await Notification.create([
      { userId: patientUser._id, type: 'warning', msg: 'Battery below 25%', read: false, time: new Date(now - 2 * 60 * 1000) },
      { userId: patientUser._id, type: 'success', msg: 'Daily goal achieved!', read: false, time: new Date(now - 60 * 60 * 1000) },
      { userId: patientUser._id, type: 'info', msg: 'Firmware v2.1.4 available', read: true, time: new Date(now - 3 * 3600 * 1000) },
      { userId: patientUser._id, type: 'danger', msg: 'Irregular gait detected', read: true, time: new Date(now - 5 * 3600 * 1000) }
    ]);

    logger.info('Database seeded successfully!');
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    logger.error('Error seeding database: ', error);
    process.exit(1);
  }
};

seedData();
