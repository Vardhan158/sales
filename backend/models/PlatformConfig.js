const mongoose = require('mongoose');

const PlatformConfigSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true }, // 'global_settings'
  generalSettings: {
    platformName: { type: String, default: 'KGS CRM Enterprise' },
    logoUrl: { type: String, default: 'https://kgscrm.com/logo.png' },
    defaultLanguage: { type: String, default: 'English (US)' },
    defaultTimeZone: { type: String, default: 'UTC-8 (Pacific)' },
    defaultCurrency: { type: String, default: 'USD ($)' },
    dateFormat: { type: String, default: 'YYYY-MM-DD' },
    timeFormat: { type: String, default: '24-hour' },
    supportEmail: { type: String, default: 'support@kgscrm.com' },
    supportPhone: { type: String, default: '+1-800-555-KGS1' },
  },
  securitySettings: {
    passwordPolicy: { type: String, default: 'Minimum 12 chars, uppercase, number, symbol' },
    require2FA: { type: Boolean, default: true },
    sessionTimeoutMinutes: { type: Number, default: 60 },
    maxLoginAttempts: { type: Number, default: 5 },
    accountLockoutDurationMinutes: { type: Number, default: 30 },
    allowedLoginMethods: { type: String, default: 'Email/Password, Google SSO, Okta SAML' },
    securityAlertsEnabled: { type: Boolean, default: true },
  },
  systemSettings: {
    maintenanceMode: { type: Boolean, default: false },
    fileUploadLimitMb: { type: Number, default: 25 },
    dataRetentionDays: { type: Number, default: 90 },
    defaultOrgMaxUsers: { type: Number, default: 50 },
    defaultTrialDays: { type: Number, default: 14 },
    emailTemplateHeader: { type: String, default: 'KGS CRM Global Notification' },
  }
}, { timestamps: true });

module.exports = mongoose.model('PlatformConfig', PlatformConfigSchema);
