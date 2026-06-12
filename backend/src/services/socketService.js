const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const logger = require('../config/logger');

let io = null;

const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: '*', // Allow all origins for IoT/web flexibility, adjust in production
      methods: ['GET', 'POST']
    }
  });

  // Authentication Middleware for socket connections
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token || socket.handshake.query?.token;

      if (!token) {
        // For development convenience, we will log a warning but allow mock sockets 
        // to connect if they specify a query param devPatientId
        const devPatientId = socket.handshake.query?.devPatientId;
        if (devPatientId) {
          socket.userId = devPatientId;
          socket.isDev = true;
          logger.warn(`Dev socket connection accepted without JWT for patient ID: ${devPatientId}`);
          return next();
        }
        return next(new Error('Authentication error: Token missing'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'super_secret_crutchiq_jwt_key_2026');
      const user = await User.findById(decoded.id).select('-password');

      if (!user) {
        return next(new Error('Authentication error: User not found'));
      }

      socket.user = user;
      socket.userId = user._id.toString();
      next();
    } catch (err) {
      logger.error('Socket authentication failure: ', err);
      next(new Error('Authentication error: Token invalid'));
    }
  });

  io.on('connection', (socket) => {
    logger.info(`Socket connected: ${socket.id} (User: ${socket.userId || 'Guest'})`);

    // Automatically join the user's own room
    if (socket.userId) {
      const personalRoom = `patient:${socket.userId}`;
      socket.join(personalRoom);
      logger.info(`Socket ${socket.id} joined personal room: ${personalRoom}`);
    }

    // Allow caregivers / doctors / simulation clients to subscribe to specific patients
    socket.on('subscribeToPatient', (patientId) => {
      // Check roles for security (doctors, caregivers, admins, or the patient themselves)
      if (socket.isDev || socket.user.role !== 'patient' || socket.userId === patientId) {
        const patientRoom = `patient:${patientId}`;
        socket.join(patientRoom);
        logger.info(`Socket ${socket.id} subscribed to patient room: ${patientRoom}`);
        socket.emit('subscribed', { room: patientRoom });
      } else {
        socket.emit('error_message', { message: 'Unauthorized subscription request' });
      }
    });

    socket.on('disconnect', () => {
      logger.info(`Socket disconnected: ${socket.id}`);
    });
  });

  return io;
};

const broadcastTelemetry = (userId, telemetryData) => {
  if (io) {
    const room = `patient:${userId}`;
    io.to(room).emit('telemetry', telemetryData);
    logger.debug(`Broadcast telemetry to room: ${room}`);
  }
};

const broadcastEmergencyAlert = (userId, alertData) => {
  if (io) {
    const room = `patient:${userId}`;
    io.to(room).emit('emergencyAlert', alertData);
    // Also broadcast to a general emergency room for caregivers/admins if connected
    io.to('caregivers').emit('emergencyAlert', { patientId: userId, alert: alertData });
    logger.warn(`Broadcast emergency alert to room: ${room}`);
  }
};

const sendNotificationUpdate = (userId, updatePayload) => {
  if (io) {
    const room = `patient:${userId}`;
    io.to(room).emit('notificationUpdate', updatePayload);
  }
};

module.exports = {
  initSocket,
  broadcastTelemetry,
  broadcastEmergencyAlert,
  sendNotificationUpdate,
  getIo: () => io
};
