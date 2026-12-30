const NotificationRecord = require('../models/NotificationRecord');
const AuditLog = require('../models/AuditLog');
const { sendEmail } = require('../utils/mailer');
const crypto = require('crypto');

const renderTemplateVariables = (text, data = {}) => {
  if (!text) return '';
  return text
    .replace(/\{\{org_name\}\}/g, data.orgName || 'Global Enterprise')
    .replace(/\{\{user_name\}\}/g, data.userName || 'Administrator')
    .replace(/\{\{timestamp\}\}/g, new Date().toLocaleString());
};

const getNotifications = async (req, res) => {
  try {
    const { search, type, channel, status, page = 1, limit = 10 } = req.query;
    let query = {};

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { message: { $regex: search, $options: 'i' } },
        { audience: { $regex: search, $options: 'i' } },
      ];
    }
    if (type && type !== 'All') query.type = type;
    if (channel && channel !== 'All') query.channel = channel;
    if (status && status !== 'All') query.status = status;

    let notifications = await NotificationRecord.find(query).sort({ createdAt: -1 });
    const unreadCount = notifications.filter(n => !n.isRead).length;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const paginated = notifications.slice(skip, skip + parseInt(limit));

    res.json({
      notifications: paginated,
      unreadCount,
      pagination: {
        total: notifications.length,
        page: parseInt(page),
        pages: Math.ceil(notifications.length / parseInt(limit))
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createNotification = async (req, res) => {
  try {
    const { type, title, message, audience, channel, status, scheduledAt, targetEmail, orgName, userName } = req.body;

    const renderedTitle = renderTemplateVariables(title, { orgName, userName });
    const renderedMessage = renderTemplateVariables(message, { orgName, userName });

    const idempotencyKey = crypto.createHash('md5').update(`${type}-${renderedTitle}-${renderedMessage}`).digest('hex');
    const existing = await NotificationRecord.findOne({ idempotencyKey });
    if (existing) {
      return res.status(400).json({ message: 'Duplicate prevention: Identical notification event was recently recorded.' });
    }

    let finalStatus = status || 'Sent';
    let blockingReason = '';

    if (channel === 'WhatsApp') {
      finalStatus = 'Blocked';
      blockingReason = 'WhatsApp delivery BLOCKED until WhatsApp Business API integration is configured.';
    }

    const notif = await NotificationRecord.create({
      type,
      title: renderedTitle,
      message: renderedMessage,
      audience: audience || 'All Organizations & Admins',
      channel: channel || 'All Channels',
      status: finalStatus,
      blockingReason,
      scheduledAt: scheduledAt ? new Date(scheduledAt) : undefined,
      idempotencyKey,
      isRead: false,
    });

    if ((channel === 'Email' || channel === 'All Channels') && finalStatus === 'Sent' && targetEmail) {
      await sendEmail({
        to: targetEmail,
        subject: `KGS CRM Alert: ${renderedTitle}`,
        html: `<div style="font-family:sans-serif;padding:20px;"><h2>${renderedTitle}</h2><p>${renderedMessage}</p></div>`,
      });
    }

    await AuditLog.create({
      actorId: req.admin._id,
      performedBy: req.admin.name,
      action: 'NOTIFICATION_SENT',
      target: `Notification: ${renderedTitle}`,
      severity: 'Info',
      ipAddress: req.ip || '127.0.0.1',
      details: `Dispatched platform notification with variable rendering via channel ${channel}`,
    });

    res.status(201).json(notif);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const markAsRead = async (req, res) => {
  try {
    const notif = await NotificationRecord.findById(req.params.id);
    if (!notif) return res.status(404).json({ message: 'Notification not found' });

    notif.isRead = !notif.isRead;
    if (req.admin && !notif.readBy.includes(req.admin._id)) {
      notif.readBy.push(req.admin._id);
    }
    await notif.save();
    res.json(notif);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const markAllAsRead = async (req, res) => {
  try {
    await NotificationRecord.updateMany({ isRead: false }, { isRead: true });
    res.json({ message: 'All notifications marked as read' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteNotification = async (req, res) => {
  try {
    const notif = await NotificationRecord.findById(req.params.id);
    if (!notif) return res.status(404).json({ message: 'Notification not found' });

    await notif.deleteOne();
    res.json({ message: 'Notification removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getNotifications, createNotification, markAsRead, markAllAsRead, deleteNotification };
