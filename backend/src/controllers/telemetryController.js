const Telemetry = require('../models/Telemetry');
const Device = require('../models/Device');
const User = require('../models/User');
const MLPrediction = require('../models/MLPrediction');
const mlClient = require('../ml/mlClient');
const emergencyService = require('../services/emergencyService');
const socketService = require('../services/socketService');
const logger = require('../config/logger');

/**
 * @desc    Get the latest telemetry reading for a user
 * @route   GET /api/telemetry/live
 * @access  Private
 */
const getLiveTelemetry = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const telemetry = await Telemetry.findOne({ userId }).sort({ timestamp: -1 });

    if (!telemetry) {
      // Return a nominal mock structured reading if none exists yet, so frontend does not crash
      return res.json({
        success: true,
        telemetry: {
          accel: { x: 0.02, y: -0.05, z: 9.81 },
          gyro: { x: 0.1, y: -0.2, z: 0.5 },
          pressure: 45,
          distance: 12,
          temperature: 36.6,
          pulse: 78,
          battery: 74,
          fallDetected: false
        }
      });
    }

    res.json({
      success: true,
      telemetry
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get historical time-series data for chart plots
 * @route   GET /api/telemetry/history
 * @access  Private
 */
const getTelemetryHistory = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const limit = parseInt(req.query.limit) || 25;

    const readings = await Telemetry.find({ userId })
      .sort({ timestamp: -1 })
      .limit(limit);

    // Map readings to the chart format expected by the frontend
    const history = readings.map(r => {
      const time = new Date(r.timestamp).toLocaleTimeString();
      const accelMag = +(Math.sqrt(r.accel.x**2 + r.accel.y**2 + r.accel.z**2)).toFixed(2);
      const gyroMag = +(Math.sqrt(r.gyro.x**2 + r.gyro.y**2 + r.gyro.z**2)).toFixed(2);
      
      return {
        time,
        pressure: r.pressure,
        pulse: r.pulse,
        accelMag,
        gyroMag,
        temperature: r.temperature,
        accelX: r.accel.x,
        accelY: r.accel.y,
        accelZ: r.accel.z,
        gyroX: r.gyro.x,
        gyroY: r.gyro.y,
        gyroZ: r.gyro.z,
        distance: r.distance,
        battery: r.battery,
        timestamp: r.timestamp
      };
    });

    // Return in chronological order
    res.json({
      success: true,
      history: history.reverse()
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Ingest raw telemetry from ESP32 / IoT Devices
 * @route   POST /api/telemetry/reading
 * @access  Public (Requires valid API key or user JWT)
 */
const ingestTelemetry = async (req, res, next) => {
  try {
    const {
      deviceSerial,
      accel,
      gyro,
      pressure,
      distance,
      temperature,
      pulse,
      battery,
      fallDetected: hardwareFallDetected
    } = req.body;

    if (!deviceSerial) {
      return res.status(400).json({ success: false, message: 'Missing deviceSerial parameter' });
    }

    // 1. Identify device and mapped user
    const device = await Device.findOne({ serial: deviceSerial });
    if (!device) {
      return res.status(404).json({ success: false, message: 'Device not registered on server' });
    }

    let targetUserId = device.assignedTo;

    // If device is not assigned to a patient, try using the authenticated user's ID
    if (!targetUserId) {
      if (req.user) {
        targetUserId = req.user._id;
        device.assignedTo = targetUserId;
        await device.save();
      } else {
        return res.status(400).json({ success: false, message: 'Device is not assigned to any patient' });
      }
    }

    // 2. Validate/parse input values
    const rawTelemetry = {
      userId: targetUserId,
      deviceSerial,
      accel: {
        x: accel?.x !== undefined ? Number(accel.x) : 0,
        y: accel?.y !== undefined ? Number(accel.y) : 0,
        z: accel?.z !== undefined ? Number(accel.z) : 9.8
      },
      gyro: {
        x: gyro?.x !== undefined ? Number(gyro.x) : 0,
        y: gyro?.y !== undefined ? Number(gyro.y) : 0,
        z: gyro?.z !== undefined ? Number(gyro.z) : 0
      },
      pressure: pressure !== undefined ? Number(pressure) : 0,
      distance: distance !== undefined ? Number(distance) : 0,
      temperature: temperature !== undefined ? Number(temperature) : 36.5,
      pulse: pulse !== undefined ? Number(pulse) : 72,
      battery: battery !== undefined ? Number(battery) : 100,
      fallDetected: hardwareFallDetected || false
    };

    // Update the device battery & status values in DB for sync
    device.battery.current = rawTelemetry.battery;
    device.status = 'connected';
    await device.save();

    // 3. Invoke ML client to get predictions (fall status and activity)
    const fallPrediction = await mlClient.getFallPrediction(rawTelemetry);
    const activityPrediction = await mlClient.getActivityPrediction(rawTelemetry);

    // Merge fall result
    const finalFallDetected = rawTelemetry.fallDetected || fallPrediction.fallDetected;

    // 4. Save Telemetry log
    const telemetry = await Telemetry.create({
      ...rawTelemetry,
      fallDetected: finalFallDetected
    });

    // 5. Save MLPrediction in DB
    const prediction = await MLPrediction.create({
      userId: targetUserId,
      activity: activityPrediction.activity,
      confidence: activityPrediction.confidence,
      fallRisk: activityPrediction.fallRisk
    });

    // 6. Handle Fall Dispatch
    if (finalFallDetected) {
      // Location data is mocked or sent via GPS, we use nominal for now
      await emergencyService.triggerEmergencyAlert(targetUserId, 'Fall Detected', {
        description: 'Corridor B, Ward 204'
      });
    }

    // 7. Emit live data over Socket.IO room for real-time dashboard plotting
    const accelMag = +(Math.sqrt(telemetry.accel.x**2 + telemetry.accel.y**2 + telemetry.accel.z**2)).toFixed(2);
    const gyroMag = +(Math.sqrt(telemetry.gyro.x**2 + telemetry.gyro.y**2 + telemetry.gyro.z**2)).toFixed(2);
    
    socketService.broadcastTelemetry(targetUserId, {
      time: new Date(telemetry.timestamp).toLocaleTimeString(),
      pressure: telemetry.pressure,
      pulse: telemetry.pulse,
      accelMag,
      gyroMag,
      temperature: telemetry.temperature,
      accelX: telemetry.accel.x,
      accelY: telemetry.accel.y,
      accelZ: telemetry.accel.z,
      gyroX: telemetry.gyro.x,
      gyroY: telemetry.gyro.y,
      gyroZ: telemetry.gyro.z,
      distance: telemetry.distance,
      battery: telemetry.battery,
      fallDetected: finalFallDetected,
      prediction: {
        activity: prediction.activity,
        confidence: prediction.confidence,
        fallRisk: prediction.fallRisk
      }
    });

    res.status(201).json({
      success: true,
      telemetry,
      prediction
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getLiveTelemetry,
  getTelemetryHistory,
  ingestTelemetry
};
