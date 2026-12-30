const mongoose = require('mongoose');

const AdminUserSchema = new mongoose.Schema({
  organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
  employeeId: { type: String, unique: true, uppercase: true },
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String },
  mobileNumber: { type: String, default: '' },
  designation: { type: String, default: 'CRM Executive' },
  department: { type: String, default: 'Sales' },
  departmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' },
  teamId: { type: mongoose.Schema.Types.ObjectId, ref: 'Team' },
  role: { type: String, enum: ['SuperAdmin', 'OrgAdmin', 'CRMExecutive'], default: 'CRMExecutive' },
  status: { type: String, enum: ['Active', 'Inactive', 'Locked', 'PendingInvitation'], default: 'Active' },
  joiningDate: { type: Date, default: Date.now },
  permissions: { type: mongoose.Schema.Types.Mixed, default: {} },
  lastLogin: { type: Date, default: Date.now },
  invitationToken: { type: String },
  invitationExpires: { type: Date },
  resetPasswordToken: { type: String },
  resetPasswordExpires: { type: Date },
  activeSessions: [{
    token: { type: String },
    ipAddress: { type: String },
    createdAt: { type: Date, default: Date.now }
  }],
}, { timestamps: true });

AdminUserSchema.pre('save', async function(next) {
  if (!this.employeeId) {
    const randomNum = Math.floor(10000 + Math.random() * 90000);
    this.employeeId = `EMP-${randomNum}`;
  }
  next();
});

module.exports = mongoose.model('AdminUser', AdminUserSchema);
