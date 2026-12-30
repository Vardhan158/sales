const mongoose = require('mongoose');

const DealSchema = new mongoose.Schema({
  organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
  title: { type: String, required: true },
  value: { type: Number, default: 0 },
  stage: { type: String, enum: ['Prospecting', 'Qualification', 'Proposal', 'Closed Won', 'Closed Lost'], default: 'Prospecting' },
  probability: { type: Number, default: 50 },
}, { timestamps: true });

module.exports = mongoose.model('Deal', DealSchema);
