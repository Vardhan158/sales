const express = require('express');
const router = express.Router();
const { getNotifications, createNotification, markAsRead, markAllAsRead, deleteNotification } = require('../controllers/notificationController');
const { protectSuperAdmin } = require('../middleware/authMiddleware');

router.route('/')
  .get(protectSuperAdmin, getNotifications)
  .post(protectSuperAdmin, createNotification);

router.patch('/mark-all-read', protectSuperAdmin, markAllAsRead);
router.patch('/:id/read', protectSuperAdmin, markAsRead);
router.delete('/:id', protectSuperAdmin, deleteNotification);

module.exports = router;
