const mongoose = require('mongoose');

const AutomationExecutionLogSchema = new mongoose.Schema({
  templateName: { type: String, required: true },
  status: { type: String, enum: ['Success', 'Failure', 'Retry'], default: 'Success' },
  details: { type: String, required: true },
  targetEntity: { type: String, default: 'Lead #1042' },
}, { timestamps: true });

module.exports = mongoose.model('AutomationExecutionLog', AutomationExecutionLogSchema);
