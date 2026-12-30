const mongoose = require('mongoose');

const DepartmentSchema = new mongoose.Schema({
  organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
  masterDepartmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'MasterConfigItem' },
  name: { type: String, required: true, trim: true },
  code: { type: String, uppercase: true },
  description: { type: String, default: '' },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

DepartmentSchema.index({ organizationId: 1, name: 1 }, { unique: true });

module.exports = mongoose.model('Department', DepartmentSchema);
