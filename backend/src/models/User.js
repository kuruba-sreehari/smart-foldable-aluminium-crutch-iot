const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const EmergencyContactSchema = new mongoose.Schema({
  name: { type: String, required: true },
  role: { type: String, required: true },
  phone: { type: String, required: true },
  available: { type: Boolean, default: true }
});

const PrivacySecuritySchema = new mongoose.Schema({
  encryption: { type: Boolean, default: true },
  twoFactor: { type: Boolean, default: true },
  dataSharing: { type: String, default: 'Hospital Only' },
  locationTracking: { type: String, default: 'Active' }
}, { _id: false });

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, index: true },
  password: { type: String, required: true },
  role: { 
    type: String, 
    enum: ['patient', 'caregiver', 'doctor', 'admin'], 
    default: 'patient' 
  },
  age: { type: Number },
  patientId: { type: String, unique: true, sparse: true, index: true },
  condition: { type: String },
  doctor: { type: String }, // Primary doctor's name
  hospital: { type: String },
  joined: { type: Date, default: Date.now },
  recoveryGoal: { type: String },
  privacySecuritySettings: { 
    type: PrivacySecuritySchema, 
    default: () => ({}) 
  },
  emergencyContacts: [EmergencyContactSchema],
  assignedCaregivers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  assignedDoctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
});

// Pre-save hook to hash password and generate patientId if needed
UserSchema.pre('save', async function (next) {
  if (this.isModified('password')) {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
  }
  
  if (this.role === 'patient' && !this.patientId) {
    const year = new Date().getFullYear();
    const rand = Math.floor(1000 + Math.random() * 9000);
    this.patientId = `PT-${year}-${rand}`;
  }
  next();
});

// Method to compare passwords
UserSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', UserSchema);
