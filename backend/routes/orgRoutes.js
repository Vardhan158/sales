const express = require('express');
const router = express.Router();
const {
  getOrganizations,
  getMyOrgProfile,
  updateMyOrgProfile,
  createOrganization,
  getOrganizationById,
  updateOrganization,
  changeOrgStatus,
  deleteOrganization,
} = require('../controllers/orgController');
const { protectSuperAdmin, protectAdmin } = require('../middleware/authMiddleware');

router.get('/my-profile', protectAdmin, getMyOrgProfile);
router.put('/my-profile', protectAdmin, updateMyOrgProfile);

router.route('/')
  .get(protectSuperAdmin, getOrganizations)
  .post(protectSuperAdmin, createOrganization);

router.route('/:id')
  .get(protectSuperAdmin, getOrganizationById)
  .put(protectSuperAdmin, updateOrganization)
  .delete(protectSuperAdmin, deleteOrganization);

router.patch('/:id/status', protectSuperAdmin, changeOrgStatus);

module.exports = router;
