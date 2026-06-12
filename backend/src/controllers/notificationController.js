const Notification = require('../models/Notification');
const socketService = require('../services/socketService');
const logger = require('../config/logger');

/**
 * @desc    Get user notifications
 * @route   GET /api/notifications
 * @access  Private
 */
const getNotifications = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const notifications = await Notification.find({ userId }).sort({ time: -1 });
    const unreadCount = notifications.filter(n => !n.read).length;

    res.json({
      success: true,
      unreadCount,
      notifications
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Mark notification as read
 * @route   PUT /api/notifications/read/:id
 * @access  Private
 */
const markRead = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const notifId = req.params.id;

    const notif = await Notification.findOne({ _id: notifId, userId });
    if (!notif) {
      return res.status(404).json({ success: false, message: 'Notification not found' });
    }

    notif.read = true;
    await notif.save();

    const unreadCount = await Notification.countDocuments({ userId, read: false });

    // Broadcast updated notification count via sockets
    socketService.sendNotificationUpdate(userId, { unreadCount });

    res.json({
      success: true,
      message: 'Notification marked as read',
      unreadCount
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Mark all user notifications as read
 * @route   PUT /api/notifications/read-all
 * @access  Private
 */
const markAllRead = async (req, res, next) => {
  try {
    const userId = req.user.id;
    
    await Notification.updateMany({ userId, read: false }, { $set: { read: true } });
    
    // Broadcast updated notification count (0)
    socketService.sendNotificationUpdate(userId, { unreadCount: 0 });

    res.json({
      success: true,
      message: 'All notifications marked as read',
      unreadCount: 0
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getNotifications,
  markRead,
  markAllRead
};
