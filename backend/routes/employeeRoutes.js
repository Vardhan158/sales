const express = require('express');
const router = express.Router();
const {
  getOrgEmployees,
  createOrgEmployee,
  updateOrgEmployee,
  resendEmployeeInvitation,
  updateEmployeeStatus,
  deleteOrgEmployee,
} = require('../controllers/employeeController');
const { protectAdmin, checkRole } = require('../middleware/authMiddleware');

router.route('/')
  .get(protectAdmin, checkRole(['OrgAdmin', 'SuperAdmin']), getOrgEmployees)
  .post(protectAdmin, checkRole(['OrgAdmin', 'SuperAdmin']), createOrgEmployee);

router.put('/:id', protectAdmin, checkRole(['OrgAdmin', 'SuperAdmin']), updateOrgEmployee);
router.post('/:id/resend', protectAdmin, checkRole(['OrgAdmin', 'SuperAdmin']), resendEmployeeInvitation);
router.patch('/:id/status', protectAdmin, checkRole(['OrgAdmin', 'SuperAdmin']), updateEmployeeStatus);
router.delete('/:id', protectAdmin, checkRole(['OrgAdmin', 'SuperAdmin']), deleteOrgEmployee);

module.exports = router;
