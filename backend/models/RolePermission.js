const mongoose = require('mongoose');

const PipelineStageSchema = new mongoose.Schema({
  name: { type: String, required: true },
  probability: { type: Number, min: 0, max: 100, default: 50 },
  stageType: { type: String, enum: ['Open', 'Won', 'Lost'], default: 'Open' },
  order: { type: Number, default: 0 },
});

const RolePermissionSchema = new mongoose.Schema({
  roleName: {
    type: String,
    enum: ['Super Admin', 'Organization Admin', 'CRM Executive'],
    required: true,
    unique: true
  },
  description: { type: String },
  modules: {
    dashboard: { type: String, enum: ['No Access', 'Read Only', 'Read & Edit'], default: 'Read Only' },
    leadManagement: { type: String, enum: ['No Access', 'Read Only', 'Read & Edit'], default: 'Read & Edit' },
    contacts: { type: String, enum: ['No Access', 'Read Only', 'Read & Edit'], default: 'Read & Edit' },
    accounts: { type: String, enum: ['No Access', 'Read Only', 'Read & Edit'], default: 'Read Only' },
    marketing: { type: String, enum: ['No Access', 'Read Only', 'Read & Edit'], default: 'Read & Edit' }, // CRM Executive combined Sales, Mkt, Fin
    dealsPipeline: { type: String, enum: ['No Access', 'Read Only', 'Read & Edit'], default: 'Read & Edit' },
    tasksFollowUps: { type: String, enum: ['No Access', 'Read Only', 'Read & Edit'], default: 'Read & Edit' },
    communication: { type: String, enum: ['No Access', 'Read Only', 'Read & Edit'], default: 'Read Only' },
    calendar: { type: String, enum: ['No Access', 'Read Only', 'Read & Edit'], default: 'Read & Edit' },
    productsServices: { type: String, enum: ['No Access', 'Read Only', 'Read & Edit'], default: 'Read Only' },
    quotations: { type: String, enum: ['No Access', 'Read Only', 'Read & Edit'], default: 'Read & Edit' },
    finance: { type: String, enum: ['No Access', 'Read Only', 'Read & Edit'], default: 'Read & Edit' }, // CRM Executive combined Sales, Mkt, Fin
    customerManagement: { type: String, enum: ['No Access', 'Read Only', 'Read & Edit'], default: 'Read Only' },
    reportsAnalytics: { type: String, enum: ['No Access', 'Read Only', 'Read & Edit'], default: 'Read Only' },
    automation: { type: String, enum: ['No Access', 'Read Only', 'Read & Edit'], default: 'No Access' },
  },
  sensitiveActions: {
    approval: { type: Boolean, default: false },
    deletion: { type: Boolean, default: false },
    export: { type: Boolean, default: false },
  }
}, { timestamps: true });

module.exports = mongoose.model('RolePermission', RolePermissionSchema);
