const mongoose = require('mongoose');

const SupportTicketSchema = new mongoose.Schema({
  ticketId: { type: String, unique: true, uppercase: true },
  organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
  organizationName: { type: String, required: true },
  raisedBy: { type: String, required: true },
  subject: { type: String, required: true },
  category: { type: String, enum: ['Billing', 'Technical', 'Integration', 'Account', 'Feature Request'], default: 'Technical' },
  description: { type: String, required: true },
  priority: { type: String, enum: ['Low', 'Medium', 'High', 'Urgent'], default: 'Medium' },
  status: { type: String, enum: ['Open', 'In Review', 'In Progress', 'Awaiting Response', 'Resolved', 'Closed'], default: 'Open' },
  assignedTo: { type: String, default: 'Unassigned' },
  resolutionDetails: { type: String, default: '' },
  attachments: [{
    filename: String,
    url: String,
  }],
  internalNotes: [{
    author: String,
    message: String,
    timestamp: { type: Date, default: Date.now }
  }],
  conversationHistory: [{
    sender: String,
    message: String,
    timestamp: { type: Date, default: Date.now }
  }],
  responseMetrics: {
    firstResponseAt: Date,
    resolvedAt: Date,
  }
}, { timestamps: true });

SupportTicketSchema.pre('save', async function(next) {
  if (!this.ticketId) {
    const randomNum = Math.floor(10000 + Math.random() * 90000);
    this.ticketId = `TICK-${randomNum}`;
  }
  next();
});

module.exports = mongoose.model('SupportTicket', SupportTicketSchema);
