const mongoose = require('mongoose');

const IntegrationConfigSchema = new mongoose.Schema({
  providerKey: { type: String, required: true, unique: true }, // 'email', 'whatsapp', 'telephony', 'leadAds', 'paymentGateway', 'webhooks', 'fileStorage', 'calendar'
  serviceName: { type: String, required: true },
  category: { type: String, required: true },
  description: { type: String },
  isEnabled: { type: Boolean, default: false },
  apiKey: { type: String, default: '' },
  apiSecret: { type: String, default: '' },
  webhookUrl: { type: String, default: '' },
  webhookSecret: { type: String, default: '' },
  verifyWebhookSignature: { type: Boolean, default: true },
  preventDuplicateEvents: { type: Boolean, default: true },
  retryAttempts: { type: Number, default: 3 },
  connectionStatus: { type: String, enum: ['Connected', 'Not configured', 'Error', 'Blocked'], default: 'Not configured' },
  lastTestedAt: { type: Date },
}, { timestamps: true });

module.exports = mongoose.model('IntegrationConfig', IntegrationConfigSchema);
