const express = require('express');
const router = express.Router();
const { getOrgDashboardStats } = require('../controllers/orgDashboardController');
const { protectAdmin } = require('../middleware/authMiddleware');

router.get('/stats', protectAdmin, getOrgDashboardStats);

module.exports = router;
