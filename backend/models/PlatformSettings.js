const mongoose = require('mongoose');

const PlatformSettingsSchema = new mongoose.Schema({
  general: {
    platformName: { type: String, default: 'KGS CRM Enterprise Super Admin' },
    supportEmail: { type: String, default: 'support@kgscrm.com' },
    supportPhone: { type: String, default: '+1-800-555-0199' },
    defaultLanguage: { type: String, default: 'English (US)' },
    defaultCurrency: { type: String, default: 'US Dollar (USD)' },
    defaultTimezone: { type: String, default: 'UTC-8 (Pacific)' },
    dateFormat: { type: String, default: 'YYYY-MM-DD' },
    logoUrl: { type: String, default: '' },
  },
  security: {
    passwordMinLength: { type: Number, default: 10 },
    requireUppercase: { type: Boolean, default: true },
    requireNumbers: { type: Boolean, default: true },
    requireSpecialChars: { type: Boolean, default: true },
    mandatoryMfa: { type: Boolean, default: true },
    sessionTimeoutMinutes: { type: Number, default: 30 },
    maxLoginAttempts: { type: Number, default: 5 },
    accountLockoutMinutes: { type: Number, default: 15 },
    maintenanceMode: { type: Boolean, default: false },
  },
  system: {
    maxUploadSizeMb: { type: Number, default: 25 },
    dataRetentionDays: { type: Number, default: 90 },
    auditLogRetentionDays: { type: Number, default: 365 },
    allowExternalWebhooks: { type: Boolean, default: true },
  },
  notifications: {
    emailAlertsEnabled: { type: Boolean, default: true },
    securityAlertsToEmail: { type: String, default: 'security@kgscrm.com' },
    dailyDigestSummary: { type: Boolean, default: true },
  }
}, { timestamps: true });

module.exports = mongoose.model('PlatformSettings', PlatformSettingsSchema);
