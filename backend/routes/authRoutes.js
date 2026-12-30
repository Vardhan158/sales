const express = require('express');
const router = express.Router();
const {
  loginSuperAdmin,
  loginOrgAdmin,
  logoutSuperAdmin,
  forgotPassword,
  resetPassword,
  changePassword,
  getSuperAdminProfile,
  getOrgAdminProfile,
  getActiveSessions,
  revokeSession,
  revokeAllSessions,
} = require('../controllers/authController');
const { protectSuperAdmin, protectAdmin } = require('../middleware/authMiddleware');

router.post('/login', loginSuperAdmin);
router.post('/admin-login', loginOrgAdmin);
router.post('/logout', protectAdmin, logoutSuperAdmin);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);

router.put('/change-password', protectAdmin, changePassword);
router.get('/profile', protectAdmin, getSuperAdminProfile);
router.get('/org-profile', protectAdmin, getOrgAdminProfile);
router.get('/sessions', protectAdmin, getActiveSessions);
router.delete('/sessions/:sessionId', protectAdmin, revokeSession);
router.delete('/sessions', protectAdmin, revokeAllSessions);

module.exports = router;
