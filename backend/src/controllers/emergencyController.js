const EmergencyAlert = require('../models/EmergencyAlert');
const User = require('../models/User');
const emergencyService = require('../services/emergencyService');
const logger = require('../config/logger');

/**
 * @desc    Trigger a manual SOS Emergency alert
 * @route   POST /api/emergencies/sos
 * @access  Private
 */
const triggerManualSOS = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { latitude, longitude, description } = req.body;

    const alert = await emergencyService.triggerEmergencyAlert(userId, 'SOS Triggered', {
      latitude,
      longitude,
      description: description || 'Room 204, Ward 2'
    });

    res.status(201).json({
      success: true,
      message: 'SOS Alert successfully dispatched',
      alert
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get emergency alert history
 * @route   GET /api/emergencies/history
 * @access  Private
 */
const getEmergencyHistory = async (req, res, next) => {
  try {
    const userId = req.user.id;
    let query = { userId };

    // If caregiver/doctor/admin, they can query by patientId in query parameters
    if (req.user.role !== 'patient' && req.query.patientId) {
      query = { userId: req.query.patientId };
    }

    const history = await EmergencyAlert.find(query).sort({ timestamp: -1 });

    res.json({
      success: true,
      history
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Resolve an active emergency alert
 * @route   PUT /api/emergencies/resolve/:id
 * @access  Private (Caregiver/Doctor/Admin)
 */
const resolveAlert = async (req, res, next) => {
  try {
    const alertId = req.params.id;
    const alert = await EmergencyAlert.findById(alertId);

    if (!alert) {
      return res.status(404).json({ success: false, message: 'Emergency alert record not found' });
    }

    alert.resolved = true;
    alert.resolvedAt = new Date();
    alert.resolvedBy = req.user.id;
    await alert.save();

    logger.info(`Emergency alert ${alertId} resolved by user: ${req.user.email}`);

    res.json({
      success: true,
      message: 'Alert marked as resolved',
      alert
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get emergency contacts checklist
 * @route   GET /api/emergencies/contacts
 * @access  Private
 */
const getEmergencyContacts = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select('emergencyContacts');
    res.json({
      success: true,
      contacts: user.emergencyContacts || []
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Add a new emergency contact
 * @route   POST /api/emergencies/contacts
 * @access  Private
 */
const addEmergencyContact = async (req, res, next) => {
  try {
    const { name, role, phone } = req.body;
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User profile not found' });
    }

    user.emergencyContacts.push({ name, role, phone, available: true });
    await user.save();

    res.status(201).json({
      success: true,
      contacts: user.emergencyContacts
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Edit/Update an emergency contact
 * @route   PUT /api/emergencies/contacts/:id
 * @access  Private
 */
const editEmergencyContact = async (req, res, next) => {
  try {
    const contactId = req.params.id;
    const { name, role, phone, available } = req.body;
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User profile not found' });
    }

    const contact = user.emergencyContacts.id(contactId);
    if (!contact) {
      return res.status(404).json({ success: false, message: 'Contact not found' });
    }

    contact.name = name || contact.name;
    contact.role = role || contact.role;
    contact.phone = phone || contact.phone;
    if (available !== undefined) contact.available = available;

    await user.save();

    res.json({
      success: true,
      contacts: user.emergencyContacts
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete an emergency contact
 * @route   DELETE /api/emergencies/contacts/:id
 * @access  Private
 */
const deleteEmergencyContact = async (req, res, next) => {
  try {
    const contactId = req.params.id;
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User profile not found' });
    }

    // Pull contact from subdocument array
    user.emergencyContacts.pull(contactId);
    await user.save();

    res.json({
      success: true,
      message: 'Contact deleted successfully',
      contacts: user.emergencyContacts
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  triggerManualSOS,
  getEmergencyHistory,
  resolveAlert,
  getEmergencyContacts,
  addEmergencyContact,
  editEmergencyContact,
  deleteEmergencyContact
};
