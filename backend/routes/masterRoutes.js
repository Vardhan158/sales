const express = require('express');
const router = express.Router();
const { getMasterItems, createMasterItem, updateMasterItem, deleteMasterItem } = require('../controllers/masterController');
const { protectSuperAdmin, protectAdmin } = require('../middleware/authMiddleware');

router.route('/')
  .get(protectAdmin, getMasterItems)
  .post(protectSuperAdmin, createMasterItem);

router.route('/:id')
  .put(protectSuperAdmin, updateMasterItem)
  .delete(protectSuperAdmin, deleteMasterItem);

module.exports = router;
