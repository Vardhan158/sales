const mongoose = require('mongoose');

const SuperAdminSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  role: { type: String, default: 'SuperAdmin' },
  mfaEnabled: { type: Boolean, default: true },
  mfaCode: { type: String },
  mfaExpires: { type: Date },
  mfaAttempts: { type: Number, default: 0 },
  resetPasswordToken: { type: String },
  resetPasswordExpires: { type: Date },
  activeSessions: [{
    token: { type: String },
    ipAddress: { type: String },
    createdAt: { type: Date, default: Date.now }
  }],
  lastLogin: { type: Date },
}, { timestamps: true });

module.exports = mongoose.model('SuperAdmin', SuperAdminSchema);
