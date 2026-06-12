const Device = require('../models/Device');
const socketService = require('../services/socketService');
const logger = require('../config/logger');

/**
 * @desc    Get assigned device details
 * @route   GET /api/devices
 * @access  Private
 */
const getAssignedDevice = async (req, res, next) => {
  try {
    const userId = req.user.id;
    let device = await Device.findOne({ assignedTo: userId });

    // Fallback: if user doesn't have a device assigned, let's auto-assign them one 
    // for seamless frontend compatibility (matching Arjun Sharma's device serial)
    if (!device) {
      device = await Device.findOne({ serial: 'CIQ-2024-A-00187' });
      if (device) {
        device.assignedTo = userId;
        await device.save();
      } else {
        // Create default device for patient
        device = await Device.create({
          serial: 'CIQ-2024-A-00187',
          assignedTo: userId,
          battery: { current: 74, health: 92, cycles: 47, voltage: 3.82 },
          calibration: { lastDate: new Date(), status: 'calibrated' },
          connection: { type: 'WiFi', signal: -62, ssid: 'Apollo-IoT-Secure' }
        });
      }
    }

    res.json({
      success: true,
      device
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Pair/register a device to a patient
 * @route   POST /api/devices/register
 * @access  Private (Patient/Admin)
 */
const registerDevice = async (req, res, next) => {
  try {
    const { serial } = req.body;
    const userId = req.user.id;

    let device = await Device.findOne({ serial });
    if (!device) {
      // Create new device if not exists
      device = await Device.create({
        serial,
        assignedTo: userId,
        status: 'connected'
      });
    } else {
      if (device.assignedTo && device.assignedTo.toString() !== userId) {
        return res.status(400).json({ success: false, message: 'Device is already assigned to another patient' });
      }
      device.assignedTo = userId;
      device.status = 'connected';
      await device.save();
    }

    logger.info(`Device registered: ${serial} assigned to patient: ${userId}`);

    res.status(200).json({
      success: true,
      message: 'Device successfully paired',
      device
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Calibrate device sensors (Simulated async pipeline)
 * @route   POST /api/devices/calibrate
 * @access  Private
 */
const calibrateDevice = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const device = await Device.findOne({ assignedTo: userId });

    if (!device) {
      return res.status(404).json({ success: false, message: 'No device paired to this user' });
    }

    // Update status to calibrating
    device.calibration.status = 'calibrating';
    await device.save();

    logger.info(`Sensor calibration started for device: ${device.serial}`);

    // Broadcast the initial status update
    const io = socketService.getIo();
    if (io) {
      io.to(`patient:${userId}`).emit('deviceUpdate', { 
        event: 'calibration_started', 
        device 
      });
    }

    // Simulate calibration completing in the background (4 seconds)
    setTimeout(async () => {
      try {
        const d = await Device.findById(device._id);
        if (d) {
          d.calibration.status = 'calibrated';
          d.calibration.lastDate = new Date();
          await d.save();

          logger.info(`Sensor calibration completed for device: ${d.serial}`);

          if (io) {
            io.to(`patient:${userId}`).emit('deviceUpdate', { 
              event: 'calibration_completed', 
              device: d 
            });
          }
        }
      } catch (err) {
        logger.error('Background calibration failed: ', err);
      }
    }, 4000);

    res.json({
      success: true,
      message: 'Calibration sequence initiated',
      device
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update device firmware (Simulated async pipeline)
 * @route   POST /api/devices/update-firmware
 * @access  Private
 */
const updateFirmware = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const device = await Device.findOne({ assignedTo: userId });

    if (!device) {
      return res.status(404).json({ success: false, message: 'No device paired to this user' });
    }

    if (device.firmware === device.latestFirmware) {
      return res.status(400).json({ success: false, message: 'Firmware is already up to date' });
    }

    // Set temporary status
    logger.info(`Firmware update sequence started for device: ${device.serial}`);

    // Broadcast starting update
    const io = socketService.getIo();
    if (io) {
      io.to(`patient:${userId}`).emit('deviceUpdate', { 
        event: 'update_started',
        progress: 0
      });
    }

    // Simulate progress updates and completion (5 seconds)
    let progress = 0;
    const intervalId = setInterval(async () => {
      progress += 20;
      if (progress >= 100) {
        clearInterval(intervalId);
        try {
          const d = await Device.findById(device._id);
          if (d) {
            d.firmware = d.latestFirmware;
            await d.save();

            logger.info(`Firmware update completed for device: ${d.serial} to version ${d.firmware}`);

            if (io) {
              io.to(`patient:${userId}`).emit('deviceUpdate', { 
                event: 'update_completed',
                device: d
              });
            }
          }
        } catch (err) {
          logger.error('Background firmware update save failed: ', err);
        }
      } else {
        if (io) {
          io.to(`patient:${userId}`).emit('deviceUpdate', { 
            event: 'update_progress',
            progress
          });
        }
      }
    }, 1000);

    res.json({
      success: true,
      message: 'Firmware update sequence initiated'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get 24h battery trend data
 * @route   GET /api/devices/battery-history
 * @access  Private
 */
const getBatteryHistory = async (req, res, next) => {
  try {
    // Return simulated battery discharge log (24 hourly entries)
    const batteryHistory = Array.from({ length: 24 }, (_, i) => ({
      hour: `${i}:00`,
      battery: Math.max(20, 100 - i * 1.1 - Math.random() * 3),
    }));

    res.json({
      success: true,
      history: batteryHistory
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAssignedDevice,
  registerDevice,
  calibrateDevice,
  updateFirmware,
  getBatteryHistory
};
