const express = require('express');
const router = express.Router();
const {
  getSystemHealth,
  getDashboardStats,
  getPlatformReports,
  auditReportExport,
  getBackups,
  createBackup,
  verifyBackup,
  restoreBackup,
  getIntegrations,
  updateIntegration,
  testIntegrationConnection,
  disconnectIntegration,
  getAIConfig,
  updateAIConfig,
  testAIConnection,
  getRoles,
  updateRolePermissions,
  createSupportTicket,
  getSupportTickets,
  updateSupportTicket,
  addTicketResponse,
  addInternalNote,
} = require('../controllers/systemController');
const { protectSuperAdmin } = require('../middleware/authMiddleware');

router.get('/health', protectSuperAdmin, getSystemHealth);
router.get('/dashboard-stats', protectSuperAdmin, getDashboardStats);
router.get('/reports', protectSuperAdmin, getPlatformReports);
router.post('/reports/export', protectSuperAdmin, auditReportExport);

router.route('/backups').get(protectSuperAdmin, getBackups).post(protectSuperAdmin, createBackup);
router.post('/backups/:id/verify', protectSuperAdmin, verifyBackup);
router.post('/backups/:id/restore', protectSuperAdmin, restoreBackup);

router.get('/integrations', protectSuperAdmin, getIntegrations);
router.put('/integrations/:id', protectSuperAdmin, updateIntegration);
router.post('/integrations/:id/test', protectSuperAdmin, testIntegrationConnection);
router.delete('/integrations/:id', protectSuperAdmin, disconnectIntegration);

router.route('/ai-config').get(protectSuperAdmin, getAIConfig).put(protectSuperAdmin, updateAIConfig);
router.post('/ai-config/test', protectSuperAdmin, testAIConnection);

router.get('/roles', protectSuperAdmin, getRoles);
router.put('/roles/:roleId', protectSuperAdmin, updateRolePermissions);

router.route('/support-tickets')
  .get(protectSuperAdmin, getSupportTickets)
  .post(protectSuperAdmin, createSupportTicket);

router.put('/support-tickets/:id', protectSuperAdmin, updateSupportTicket);
router.post('/support-tickets/:id/response', protectSuperAdmin, addTicketResponse);
router.post('/support-tickets/:id/internal-notes', protectSuperAdmin, addInternalNote);

module.exports = router;
