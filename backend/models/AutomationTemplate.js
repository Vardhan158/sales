const mongoose = require('mongoose');

const AutomationTemplateSchema = new mongoose.Schema({
  organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', default: null }, // null = global template, or tenant-scoped
  name: { type: String, required: true, trim: true },
  trigger: { type: String, required: true },
  conditionType: { type: String, enum: ['AND', 'OR'], default: 'AND' },
  conditions: [{ field: String, operator: String, value: String }],
  actions: [{ type: String }],
  isActive: { type: Boolean, default: true },
  sharedCount: { type: Number, default: 0 },
  category: { type: String, enum: ['Leads', 'Deals', 'Tasks', 'Finance', 'Renewals'], default: 'Leads' },
  executionStatus: { type: String, enum: ['Ready', 'Blocked', 'Failed'], default: 'Ready' },
  blockingReason: { type: String, default: '' },
  escalationRole: { type: String, enum: ['Super Admin', 'Organization Admin', 'CRM Executive'], default: 'Organization Admin' },
}, { timestamps: true });

module.exports = mongoose.model('AutomationTemplate', AutomationTemplateSchema);
