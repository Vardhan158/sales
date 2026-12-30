const mongoose = require('mongoose');

const NotificationRecordSchema = new mongoose.Schema({
  organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', default: null },
  type: {
    type: String,
    enum: [
      'Organization Created',
      'Organization Status Change',
      'Admin Invitation Pending',
      'Unauthorized Access Alert',
      'Integration Failure',
      'Automation Failure',
      'Backup Failure',
      'AI Usage Threshold Exceeded',
      'Support Ticket Escalation',
      'Scheduled Maintenance',
      'Platform Announcement'
    ],
    required: true
  },
  title: { type: String, required: true },
  message: { type: String, required: true },
  audience: { type: String, default: 'All Organizations & Admins' },
  channel: { type: String, enum: ['In-app', 'Email', 'WhatsApp', 'All Channels'], default: 'All Channels' },
  status: { type: String, enum: ['Sent', 'Scheduled', 'Failed', 'Blocked', 'Retrying'], default: 'Sent' },
  blockingReason: { type: String, default: '' },
  scheduledAt: { type: Date },
  retryCount: { type: Number, default: 0 },
  maxRetries: { type: Number, default: 3 },
  idempotencyKey: { type: String, unique: true, sparse: true },
  recipientReadStates: [{
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'AdminUser' },
    isRead: { type: Boolean, default: false }
  }],
  isRead: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('NotificationRecord', NotificationRecordSchema);
