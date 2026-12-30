const mongoose = require('mongoose');

const HealthHistorySchema = new mongoose.Schema({
  status: { type: String, enum: ['Healthy', 'Degraded', 'Unhealthy'], default: 'Healthy' },
  timestamp: { type: Date, default: Date.now },
});

const SystemHealthSchema = new mongoose.Schema({
  overallStatus: { type: String, enum: ['Healthy', 'Degraded', 'Unhealthy'], default: 'Healthy' },
  previousStatus: { type: String, enum: ['Healthy', 'Degraded', 'Unhealthy'], default: 'Healthy' },
  uptimeSeconds: { type: Number, default: 0 },
  apiResponseTimeMs: { type: Number, default: 14 },
  errorRatePercent: { type: Number, default: 0.02 },
  cpuUsagePercent: { type: Number, default: 22.4 },
  memoryUsagePercent: { type: Number, default: 41.8 },
  dbStatus: { type: String, enum: ['Healthy', 'Degraded', 'Unhealthy', 'Unknown'], default: 'Healthy' },
  dbLatencyMs: { type: Number, default: 8 },
  workerHeartbeat: { type: Date, default: Date.now },
  workerStatus: { type: String, enum: ['Healthy', 'Stale', 'Unhealthy'], default: 'Healthy' },
  pendingJobs: { type: Number, default: 0 },
  failedJobs: { type: Number, default: 0 },
  brevoSmtpStatus: { type: String, enum: ['Healthy', 'Not Configured', 'Unhealthy', 'Unknown'], default: 'Healthy' },
  aiProviderStatus: { type: String, enum: ['Healthy', 'Not Configured', 'Unhealthy', 'Unknown'], default: 'Healthy' },
  fileStorageStatus: { type: String, enum: ['Healthy', 'Not Configured', 'Unhealthy', 'Unknown'], default: 'Not Configured' },
  storageUsageMb: { type: Number, default: 124.5 },
  lastSuccessfulBackup: { type: Date, default: Date.now },
  lastCheckedAt: { type: Date, default: Date.now },
  healthHistory: [HealthHistorySchema],
}, { timestamps: true });

module.exports = mongoose.model('SystemHealth', SystemHealthSchema);
