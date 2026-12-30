const mongoose = require('mongoose');

const InvoiceSchema = new mongoose.Schema({
  organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
  invoiceNumber: { type: String, required: true, uppercase: true },
  amount: { type: Number, default: 0 },
  outstandingBalance: { type: Number, default: 0 },
  status: { type: String, enum: ['Unpaid', 'Partially Paid', 'Paid', 'Overdue'], default: 'Unpaid' },
  dueDate: { type: Date },
}, { timestamps: true });

module.exports = mongoose.model('Invoice', InvoiceSchema);
