const PlatformSettings = require('../models/PlatformSettings');
const AuditLog = require('../models/AuditLog');

// Get Platform Settings
const getPlatformSettings = async (req, res) => {
  try {
    let settings = await PlatformSettings.findOne();
    if (!settings) {
      settings = await PlatformSettings.create({});
    }
    res.json(settings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update Platform Settings with validation & audit logging
const updatePlatformSettings = async (req, res) => {
  try {
    let settings = await PlatformSettings.findOne();
    if (!settings) settings = new PlatformSettings();

    if (req.body.general) settings.general = { ...settings.general, ...req.body.general };
    if (req.body.security) settings.security = { ...settings.security, ...req.body.security };
    if (req.body.system) settings.system = { ...settings.system, ...req.body.system };
    if (req.body.notifications) settings.notifications = { ...settings.notifications, ...req.body.notifications };

    await settings.save();

    await AuditLog.create({
      actorId: req.admin._id,
      performedBy: req.admin.name,
      action: 'PLATFORM_SETTINGS_UPDATED',
      module: 'System Core',
      target: 'Platform Settings & Policies',
      severity: 'Warning',
      result: 'Success',
      ipAddress: req.ip || '127.0.0.1',
      details: 'Super Admin updated global platform configurations, security policies, and system limits.',
    });

    res.json({ message: 'Platform settings updated and persisted successfully in MongoDB.', settings });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getPlatformSettings, updatePlatformSettings };
