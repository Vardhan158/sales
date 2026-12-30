const express = require('express');
const router = express.Router();
const { getPlatformSettings, updatePlatformSettings } = require('../controllers/configController');
const { protectSuperAdmin } = require('../middleware/authMiddleware');

router.route('/')
  .get(protectSuperAdmin, getPlatformSettings)
  .put(protectSuperAdmin, updatePlatformSettings);

module.exports = router;
