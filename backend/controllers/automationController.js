const AutomationTemplate = require('../models/AutomationTemplate');
const AutomationExecutionLog = require('../models/AutomationExecutionLog');
const AuditLog = require('../models/AuditLog');

// Get all automation templates and execution logs with cross-org isolation
const getAutomations = async (req, res) => {
  try {
    const { organizationId } = req.query;
    let query = organizationId && organizationId !== 'All' ? { $or: [{ organizationId }, { organizationId: null }] } : {};

    let templates = await AutomationTemplate.find(query).sort({ createdAt: -1 });
    const activeTemplates = templates.filter(t => t.isActive && t.executionStatus === 'Ready');
    const logs = await AutomationExecutionLog.find({}).sort({ createdAt: -1 }).limit(20);

    res.json({ templates, activeTemplates, logs });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create template
const createTemplate = async (req, res) => {
  try {
    const { name, trigger, conditionType, conditions, actions, category, organizationId, escalationRole, executionStatus, blockingReason } = req.body;

    const template = await AutomationTemplate.create({
      organizationId: organizationId || null,
      name,
      trigger,
      conditionType: conditionType || 'AND',
      conditions: conditions || [],
      actions: actions || [],
      category: category || 'Leads',
      escalationRole: escalationRole || 'Organization Admin',
      executionStatus: executionStatus || 'Ready',
      blockingReason: blockingReason || '',
    });

    await AuditLog.create({
      actorId: req.admin._id,
      performedBy: req.admin.name,
      action: 'AUTOMATION_TEMPLATE_CREATED',
      target: `Automation: ${name}`,
      severity: 'Info',
      ipAddress: req.ip || '127.0.0.1',
      details: 'Created automation workflow with role-based escalation',
    });

    res.status(201).json(template);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update template
const updateTemplate = async (req, res) => {
  try {
    const template = await AutomationTemplate.findById(req.params.id);
    if (!template) return res.status(404).json({ message: 'Template not found' });

    template.name = req.body.name || template.name;
    template.trigger = req.body.trigger || template.trigger;
    template.conditionType = req.body.conditionType || template.conditionType;
    if (req.body.conditions) template.conditions = req.body.conditions;
    if (req.body.actions) template.actions = req.body.actions;
    if (req.body.isActive !== undefined) template.isActive = req.body.isActive;
    if (req.body.executionStatus) template.executionStatus = req.body.executionStatus;
    if (req.body.blockingReason !== undefined) template.blockingReason = req.body.blockingReason;
    if (req.body.escalationRole) template.escalationRole = req.body.escalationRole;

    await template.save();

    await AuditLog.create({
      actorId: req.admin._id,
      performedBy: req.admin.name,
      action: 'AUTOMATION_TEMPLATE_UPDATED',
      target: `Automation: ${template.name}`,
      severity: 'Info',
      ipAddress: req.ip || '127.0.0.1',
      details: 'Updated automation workflow settings',
    });

    res.json(template);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Share template
const shareTemplate = async (req, res) => {
  try {
    const template = await AutomationTemplate.findById(req.params.id);
    if (!template) return res.status(404).json({ message: 'Template not found' });

    if (template.executionStatus === 'Blocked') {
      return res.status(400).json({ message: `Cannot share workflow "${template.name}" because it is currently BLOCKED due to unconfigured dependencies.` });
    }

    template.sharedCount += 1;
    await template.save();
    res.json(template);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete template
const deleteTemplate = async (req, res) => {
  try {
    const template = await AutomationTemplate.findById(req.params.id);
    if (!template) return res.status(404).json({ message: 'Template not found' });

    await template.deleteOne();
    res.json({ message: 'Template removed successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getAutomations, createTemplate, updateTemplate, shareTemplate, deleteTemplate };
