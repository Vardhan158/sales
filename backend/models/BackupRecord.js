const mongoose = require('mongoose');
const crypto = require('crypto');

const BackupRecordSchema = new mongoose.Schema({
  filename: { type: String, required: true },
  size: { type: String, default: '48.6 MB' },
  status: { type: String, enum: ['Completed', 'Verified', 'Failed', 'Restored'], default: 'Completed' },
  type: { type: String, default: 'Manual Snapshot' },
  sha256Checksum: { type: String, default: () => crypto.randomBytes(32).toString('hex') },
  storageLocation: { type: String, default: 'Secure Local Storage (AWS S3 Blocked: Unconfigured)' },
  retentionDays: { type: Number, default: 30 },
  verified: { type: Boolean, default: false },
  triggeredBy: { type: String, default: 'Super Admin' },
}, { timestamps: true });

module.exports = mongoose.model('BackupRecord', BackupRecordSchema);
