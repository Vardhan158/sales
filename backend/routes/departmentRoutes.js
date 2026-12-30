const express = require('express');
const router = express.Router();
const {
  getDepartmentsAndTeams,
  createDepartment,
  updateDepartment,
  deleteDepartment,
  createTeam,
  updateTeam,
  deleteTeam,
} = require('../controllers/departmentController');
const { protectAdmin } = require('../middleware/authMiddleware');

router.get('/', protectAdmin, getDepartmentsAndTeams);
router.post('/departments', protectAdmin, createDepartment);
router.put('/departments/:id', protectAdmin, updateDepartment);
router.delete('/departments/:id', protectAdmin, deleteDepartment);

router.post('/teams', protectAdmin, createTeam);
router.put('/teams/:id', protectAdmin, updateTeam);
router.delete('/teams/:id', protectAdmin, deleteTeam);

module.exports = router;
