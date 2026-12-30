const mongoose = require('mongoose');
const crypto = require('crypto');

const AuditLogSchema = new mongoose.Schema({
  eventId: { type: String, unique: true, uppercase: true },
  requestId: { type: String, default: () => `REQ-${Math.floor(100000 + Math.random() * 900000)}` },
  actorId: { type: mongoose.Schema.Types.ObjectId, ref: 'SuperAdmin' },
  performedBy: { type: String, required: true },
  organization: { type: String, default: 'Global Platform' },
  module: { type: String, default: 'System Core' },
  action: { type: String, required: true },
  target: { type: String },
  severity: { type: String, enum: ['Info', 'Warning', 'Critical'], default: 'Info' },
  result: { type: String, enum: ['Success', 'Failure'], default: 'Success' },
  ipAddress: { type: String, default: '127.0.0.1' },
  details: { type: String },
  previousValue: { type: String, default: '' },
  newValue: { type: String, default: '' },
  previousHash: { type: String, default: '0000000000000000000000000000000000000000000000000000000000000000' },
  hash: { type: String },
}, { timestamps: true });

AuditLogSchema.pre('save', async function(next) {
  if (!this.eventId) {
    const randomNum = Math.floor(100000 + Math.random() * 900000);
    this.eventId = `AUDIT-${randomNum}`;
  }

  if (!this.hash) {
    // Find previous log to link hash chain
    const lastLog = await mongoose.model('AuditLog').findOne().sort({ createdAt: -1 });
    if (lastLog && lastLog.hash) {
      this.previousHash = lastLog.hash;
    }

    const payload = `${this.previousHash}:${this.eventId}:${this.createdAt || new Date().toISOString()}:${this.action}:${this.performedBy}`;
    this.hash = crypto.createHash('sha256').update(payload).digest('hex');
  }

  next();
});

module.exports = mongoose.model('AuditLog', AuditLogSchema);
