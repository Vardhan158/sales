const mongoose = require('mongoose');

const TeamSchema = new mongoose.Schema({
  organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
  departmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true },
  name: { type: String, required: true, trim: true },
  code: { type: String, uppercase: true },
  description: { type: String, default: '' },
  teamLeaderId: { type: mongoose.Schema.Types.ObjectId, ref: 'AdminUser', default: null },
  members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'AdminUser' }],
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

TeamSchema.index({ organizationId: 1, departmentId: 1, name: 1 }, { unique: true });

TeamSchema.pre('save', async function(next) {
  if (!this.code) {
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    this.code = `TEAM-${randomNum}`;
  }
  next();
});

module.exports = mongoose.model('Team', TeamSchema);
