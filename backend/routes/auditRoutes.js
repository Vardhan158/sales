const express = require('express');
const router = express.Router();
const { getAuditLogs, verifyAuditIntegrity, exportAuditLogs } = require('../controllers/auditController');
const { protectSuperAdmin } = require('../middleware/authMiddleware');

router.get('/', protectSuperAdmin, getAuditLogs);
router.get('/verify-integrity', protectSuperAdmin, verifyAuditIntegrity);
router.post('/export', protectSuperAdmin, exportAuditLogs);

module.exports = router;
