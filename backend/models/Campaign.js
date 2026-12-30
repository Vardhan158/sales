const mongoose = require('mongoose');

const CampaignSchema = new mongoose.Schema({
  organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
  name: { type: String, required: true },
  budget: { type: Number, default: 0 },
  status: { type: String, enum: ['Planning', 'Active', 'Completed', 'Paused'], default: 'Planning' },
}, { timestamps: true });

module.exports = mongoose.model('Campaign', CampaignSchema);
