const express = require('express');
const router = express.Router();
const { getAutomations, createTemplate, updateTemplate, shareTemplate, deleteTemplate } = require('../controllers/automationController');
const { protectSuperAdmin } = require('../middleware/authMiddleware');

router.route('/')
  .get(protectSuperAdmin, getAutomations)
  .post(protectSuperAdmin, createTemplate);

router.route('/:id')
  .put(protectSuperAdmin, updateTemplate)
  .delete(protectSuperAdmin, deleteTemplate);

router.post('/:id/share', protectSuperAdmin, shareTemplate);

module.exports = router;
