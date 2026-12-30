const mongoose = require('mongoose');

const PipelineStageSchema = new mongoose.Schema({
  name: { type: String, required: true },
  probability: { type: Number, min: 0, max: 100, default: 50 },
  stageType: { type: String, enum: ['Open', 'Won', 'Lost'], default: 'Open' },
  order: { type: Number, default: 0 },
});

const MasterConfigItemSchema = new mongoose.Schema({
  category: {
    type: String,
    enum: [
      'industry',
      'department',
      'leadSource',
      'leadStatus',
      'pipelineTemplate',
      'lostReason',
      'activityType',
      'taskPriority',
      'currency',
      'paymentMethod',
      'notificationTemplate',
      'productCategory',
      'unitOfMeasurement'
    ],
    required: true
  },
  name: { type: String, required: true, trim: true },
  code: { type: String, uppercase: true, trim: true },
  description: { type: String, default: '' },
  subject: { type: String, default: '' },
  messageBody: { type: String, default: '' },
  variables: [{ type: String }],
  stages: [PipelineStageSchema],
  isActive: { type: Boolean, default: true },
  isGlobalDefault: { type: Boolean, default: false },
}, { timestamps: true });

MasterConfigItemSchema.index({ category: 1, name: 1 }, { unique: true });

module.exports = mongoose.model('MasterConfigItem', MasterConfigItemSchema);
