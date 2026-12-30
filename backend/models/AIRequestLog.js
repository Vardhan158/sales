const mongoose = require('mongoose');

const AIRequestLogSchema = new mongoose.Schema({
  organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', default: null },
  featureName: { type: String, required: true },
  status: { type: String, enum: ['Success', 'Error', 'Blocked'], default: 'Success' },
  tokensUsed: { type: Number, default: 0 },
  costUsd: { type: Number, default: 0.00 },
  errorMessage: { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('AIRequestLog', AIRequestLogSchema);
