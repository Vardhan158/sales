const express = require('express');
const router = express.Router();
const {
  getOrgPermissionsData,
  updateEmployeePermissions,
  resetEmployeePermissions,
} = require('../controllers/orgPermissionController');
const { protectAdmin, checkRole } = require('../middleware/authMiddleware');

router.get('/', protectAdmin, checkRole(['OrgAdmin', 'SuperAdmin']), getOrgPermissionsData);
router.put('/:employeeId', protectAdmin, checkRole(['OrgAdmin', 'SuperAdmin']), updateEmployeePermissions);
router.post('/:employeeId/reset', protectAdmin, checkRole(['OrgAdmin', 'SuperAdmin']), resetEmployeePermissions);

module.exports = router;
