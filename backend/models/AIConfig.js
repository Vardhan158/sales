const mongoose = require('mongoose');

const AIConfigSchema = new mongoose.Schema({
  provider: { type: String, default: 'Google Vertex AI / Gemini Nano' },
  modelName: { type: String, default: 'gemini-1.5-pro' },
  apiKey: { type: String, default: '' },
  connectionStatus: { type: String, enum: ['Connected', 'Not configured', 'Blocked'], default: 'Blocked' },
  temperature: { type: Number, default: 0.7 },
  maxTokens: { type: Number, default: 2048 },
  isEnabled: { type: Boolean, default: true },
  features: {
    leadScoring: { type: Boolean, default: true },
    callTranscription: { type: Boolean, default: true },
    callSummary: { type: Boolean, default: true },
    sentimentAnalysis: { type: Boolean, default: true },
    followUpSuggestions: { type: Boolean, default: true },
    dealInsights: { type: Boolean, default: true },
    emailAssistance: { type: Boolean, default: true },
    salesAnalytics: { type: Boolean, default: true },
  },
  orgUsageLimitTokens: { type: Number, default: 500000 },
  monthlyTokenUsage: { type: Number, default: 142850 },
  estimatedCostUsd: { type: Number, default: 42.85 },
  dataRetentionDays: { type: Number, default: 90 },
  promptTemplates: [{
    title: { type: String },
    prompt: { type: String }
  }],
}, { timestamps: true });

module.exports = mongoose.model('AIConfig', AIConfigSchema);
