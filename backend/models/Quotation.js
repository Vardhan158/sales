const mongoose = require('mongoose');

const QuotationSchema = new mongoose.Schema({
  organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
  quotationNumber: { type: String, required: true, uppercase: true },
  totalAmount: { type: Number, default: 0 },
  status: { type: String, enum: ['Draft', 'Sent', 'Accepted', 'Rejected'], default: 'Draft' },
}, { timestamps: true });

module.exports = mongoose.model('Quotation', QuotationSchema);
