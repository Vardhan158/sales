const mongoose = require('mongoose');

const LeadSchema = new mongoose.Schema({
  organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
  name: { type: String, required: true },
  email: { type: String, required: true, lowercase: true },
  phone: { type: String, default: '' },
  status: { type: String, enum: ['New', 'Contacted', 'Qualified', 'Lost', 'Converted'], default: 'New' },
  source: { type: String, default: 'Website' },
}, { timestamps: true });

module.exports = mongoose.model('Lead', LeadSchema);
