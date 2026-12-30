const express = require('express');
const router = express.Router();
const { getAllAdmins, createAdmin, updateAdmin, resendInvitation, activateAdminAccount, updateAdminStatus, deleteAdmin } = require('../controllers/adminController');
const { protectSuperAdmin } = require('../middleware/authMiddleware');

router.post('/activate', activateAdminAccount);

router.route('/')
  .get(protectSuperAdmin, getAllAdmins)
  .post(protectSuperAdmin, createAdmin);

router.put('/:id', protectSuperAdmin, updateAdmin);
router.post('/:id/resend', protectSuperAdmin, resendInvitation);
router.patch('/:id/status', protectSuperAdmin, updateAdminStatus);
router.delete('/:id', protectSuperAdmin, deleteAdmin);

module.exports = router;
