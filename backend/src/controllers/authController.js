const User = require('../models/User');
const jwt = require('jsonwebtoken');
const logger = require('../config/logger');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'super_secret_crutchiq_jwt_key_2026', {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  });
};

/**
 * @desc    Register a new user
 * @route   POST /api/auth/register
 * @access  Public
 */
const register = async (req, res, next) => {
  try {
    const { name, email, password, role, age, condition, hospital, doctor, recoveryGoal } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'User already exists with this email' });
    }

    // Create user. The Mongoose pre-save hook hashes the password and generates patientId if role === 'patient'
    const user = await User.create({
      name,
      email,
      password,
      role: role || 'patient',
      age,
      condition,
      hospital,
      doctor,
      recoveryGoal,
      emergencyContacts: role === 'patient' || !role ? [
        { name: 'Dr. Priya Nair', role: 'Primary Physician', phone: '+91 98400 12345', available: true },
        { name: 'Riya Sharma', role: 'Emergency Contact (Daughter)', phone: '+91 98400 67890', available: true }
      ] : []
    });

    const token = generateToken(user._id);

    logger.info(`User registered successfully: ${user.email} (Role: ${user.role})`);

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        patientId: user.patientId,
        name: user.name,
        email: user.email,
        role: user.role,
        age: user.age,
        condition: user.condition,
        doctor: user.doctor,
        hospital: user.hospital,
        joined: user.joined,
        recoveryGoal: user.recoveryGoal,
        privacySecuritySettings: user.privacySecuritySettings,
        emergencyContacts: user.emergencyContacts
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Authenticate user & get token
 * @route   POST /api/auth/login
 * @access  Public
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const token = generateToken(user._id);

    logger.info(`User logged in successfully: ${user.email}`);

    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        patientId: user.patientId,
        name: user.name,
        email: user.email,
        role: user.role,
        age: user.age,
        condition: user.condition,
        doctor: user.doctor,
        hospital: user.hospital,
        joined: user.joined,
        recoveryGoal: user.recoveryGoal,
        privacySecuritySettings: user.privacySecuritySettings,
        emergencyContacts: user.emergencyContacts
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Trigger mock forgot password reset email
 * @route   POST /api/auth/forgot-password
 * @access  Public
 */
const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    
    // We log whether the user exists or not, but return success to avoid user enumeration
    if (!user) {
      logger.warn(`Password reset requested for non-existent email: ${email}`);
    } else {
      logger.info(`Mock password reset link requested for user: ${email}`);
    }

    // In a real app we'd generate a token, save it, and send a real email. Here we mock it.
    res.json({
      success: true,
      message: 'If a user exists with this email, a reset link has been sent.'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get current user profile
 * @route   GET /api/auth/me
 * @access  Private
 */
const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json({
      success: true,
      user
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update user profile details
 * @route   PUT /api/auth/profile
 * @access  Private
 */
const updateProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const { name, email, phone, age, condition, doctor, hospital, recoveryGoal } = req.body;

    user.name = name || user.name;
    user.email = email || user.email;
    user.phone = phone || user.phone;
    user.age = age !== undefined ? age : user.age;
    user.condition = condition !== undefined ? condition : user.condition;
    user.doctor = doctor !== undefined ? doctor : user.doctor;
    user.hospital = hospital !== undefined ? hospital : user.hospital;
    user.recoveryGoal = recoveryGoal !== undefined ? recoveryGoal : user.recoveryGoal;

    const updatedUser = await user.save();
    
    logger.info(`Profile updated for user: ${updatedUser.email}`);

    res.json({
      success: true,
      user: {
        id: updatedUser._id,
        patientId: updatedUser.patientId,
        name: updatedUser.name,
        email: updatedUser.email,
        phone: updatedUser.phone,
        role: updatedUser.role,
        age: updatedUser.age,
        condition: updatedUser.condition,
        doctor: updatedUser.doctor,
        hospital: updatedUser.hospital,
        joined: updatedUser.joined,
        recoveryGoal: updatedUser.recoveryGoal,
        privacySecuritySettings: updatedUser.privacySecuritySettings,
        emergencyContacts: updatedUser.emergencyContacts
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update privacy and security settings
 * @route   PUT /api/auth/privacy-settings
 * @access  Private
 */
const updatePrivacySettings = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const { encryption, twoFactor, dataSharing, locationTracking } = req.body;

    if (!user.privacySecuritySettings) {
      user.privacySecuritySettings = {};
    }

    if (encryption !== undefined) user.privacySecuritySettings.encryption = encryption;
    if (twoFactor !== undefined) user.privacySecuritySettings.twoFactor = twoFactor;
    if (dataSharing !== undefined) user.privacySecuritySettings.dataSharing = dataSharing;
    if (locationTracking !== undefined) user.privacySecuritySettings.locationTracking = locationTracking;

    await user.save();

    logger.info(`Privacy settings updated for user: ${user.email}`);

    res.json({
      success: true,
      privacySecuritySettings: user.privacySecuritySettings
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  forgotPassword,
  getMe,
  updateProfile,
  updatePrivacySettings
};
