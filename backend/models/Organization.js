const mongoose = require('mongoose');

const OrganizationSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  code: { type: String, unique: true, uppercase: true },
  orgType: { type: String, enum: ['Enterprise', 'SME', 'Startup', 'Government'], default: 'SME' },
  industry: { type: String, default: 'Information Technology' },
  domain: { type: String, required: true, unique: true, lowercase: true, trim: true },
  status: { type: String, enum: ['Draft', 'Pending Activation', 'Active', 'Suspended', 'Trial', 'Archived'], default: 'Draft' },
  adminEmail: { type: String, required: true, lowercase: true },
  adminName: { type: String, required: true },
  contactNumber: { type: String, default: '+1-555-0199' },
  address: { type: String, default: '123 Business Rd' },
  country: { type: String, default: 'Canada' },
  state: { type: String, default: 'Ontario' },
  city: { type: String, default: 'Toronto' },
  timeZone: { type: String, default: 'UTC-5 (Eastern)' },
  defaultCurrency: { type: String, default: 'US Dollar (USD)' },
  logoUrl: { type: String, default: '' },
  maxUsers: { type: Number, default: 50 },
  currentUsers: { type: Number, default: 1 },
  modulesEnabled: {
    dashboard: { type: Boolean, default: true },
    marketing: { type: Boolean, default: true },
    leads: { type: Boolean, default: true },
    contacts: { type: Boolean, default: true },
    accounts: { type: Boolean, default: true },
    deals: { type: Boolean, default: true },
    tasks: { type: Boolean, default: true },
    communication: { type: Boolean, default: true },
    calendar: { type: Boolean, default: true },
    products: { type: Boolean, default: true },
    quotations: { type: Boolean, default: true },
    finance: { type: Boolean, default: false },
    customers: { type: Boolean, default: true },
    reports: { type: Boolean, default: true },
    automation: { type: Boolean, default: true },
    ai: { type: Boolean, default: false },
    integrations: { type: Boolean, default: false },
  },
  expiresAt: { type: Date },
}, { timestamps: true });

OrganizationSchema.pre('save', async function(next) {
  if (!this.code) {
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    this.code = `KGS-ORG-${randomNum}`;
  }
  if (this.modulesEnabled) {
    this.modulesEnabled.dashboard = true;
  }
  next();
});

module.exports = mongoose.model('Organization', OrganizationSchema);
