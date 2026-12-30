const MasterConfigItem = require('../models/MasterConfigItem');
const AuditLog = require('../models/AuditLog');

const validatePipelineStages = (stages) => {
  if (!stages || !Array.isArray(stages) || stages.length === 0) {
    return 'Pipeline template must have at least one stage.';
  }
  const stageNames = new Set();
  let wonCount = 0;
  let lostCount = 0;

  for (const s of stages) {
    if (!s.name || s.name.trim() === '') {
      return 'All stages must have a valid name.';
    }
    if (stageNames.has(s.name.trim().toLowerCase())) {
      return `Stage names must be unique. Duplicate found: "${s.name}".`;
    }
    stageNames.add(s.name.trim().toLowerCase());

    if (s.stageType === 'Won') wonCount++;
    if (s.stageType === 'Lost') lostCount++;
  }

  if (wonCount !== 1) {
    return `Pipeline must have exactly one "Won" terminal stage (found ${wonCount}).`;
  }
  if (lostCount !== 1) {
    return `Pipeline must have exactly one "Lost" terminal stage (found ${lostCount}).`;
  }
  return null;
};

// Get master items by category or all (supports all master categories including productCategory and unitOfMeasurement)
const getMasterItems = async (req, res) => {
  try {
    const { category } = req.query;
    let query = category ? { category } : {};

    let items = await MasterConfigItem.find(query).sort({ createdAt: -1 });

    if (items.length === 0 && !category) {
      const defaults = [
        { category: 'industry', name: 'Information Technology', code: 'IT', isGlobalDefault: true },
        { category: 'industry', name: 'Healthcare & Life Sciences', code: 'HEALTH', isGlobalDefault: true },
        { category: 'industry', name: 'Real Estate', code: 'RE', isGlobalDefault: true },
        { category: 'department', name: 'Sales', code: 'SALES', isGlobalDefault: true },
        { category: 'department', name: 'Marketing', code: 'MKT', isGlobalDefault: true },
        { category: 'department', name: 'Finance', code: 'FIN', isGlobalDefault: true },
        { category: 'leadSource', name: 'Website Organic', code: 'WEB', isGlobalDefault: true },
        { category: 'leadSource', name: 'Client Referral', code: 'REF', isGlobalDefault: true },
        { category: 'leadStatus', name: 'New Lead', code: 'NEW', isGlobalDefault: true },
        { category: 'leadStatus', name: 'Qualified', code: 'QUAL', isGlobalDefault: true },
        {
          category: 'pipelineTemplate',
          name: 'Standard B2B Sales Pipeline',
          code: 'B2B',
          description: 'Standard enterprise B2B sales lifecycle',
          stages: [
            { name: 'Prospecting', probability: 10, stageType: 'Open', order: 1 },
            { name: 'Qualification', probability: 30, stageType: 'Open', order: 2 },
            { name: 'Proposal', probability: 60, stageType: 'Open', order: 3 },
            { name: 'Closed Won', probability: 100, stageType: 'Won', order: 4 },
            { name: 'Closed Lost', probability: 0, stageType: 'Lost', order: 5 },
          ],
          isGlobalDefault: true
        },
        { category: 'lostReason', name: 'Pricing Too High', code: 'PRICE', isGlobalDefault: true },
        { category: 'lostReason', name: 'Competitor Chosen', code: 'COMP', isGlobalDefault: true },
        { category: 'activityType', name: 'Discovery Call', code: 'CALL', isGlobalDefault: true },
        { category: 'activityType', name: 'Product Demo', code: 'DEMO', isGlobalDefault: true },
        { category: 'taskPriority', name: 'High', code: 'HIGH', isGlobalDefault: true },
        { category: 'currency', name: 'US Dollar (USD)', code: 'USD', isGlobalDefault: true },
        { category: 'currency', name: 'Indian Rupee (INR)', code: 'INR', isGlobalDefault: true },
        { category: 'paymentMethod', name: 'Bank Wire Transfer', code: 'WIRE', isGlobalDefault: true },
        { category: 'paymentMethod', name: 'Credit Card / Stripe', code: 'CARD', isGlobalDefault: true },
        {
          category: 'notificationTemplate',
          name: 'Welcome Email Template',
          code: 'WELCOME',
          subject: 'Welcome to KGS CRM, {{org_name}}!',
          messageBody: 'Hello {{user_name}}, welcome aboard.',
          variables: ['{{org_name}}', '{{user_name}}'],
          isGlobalDefault: true
        },
        { category: 'productCategory', name: 'SaaS Enterprise Subscription', code: 'SAAS', isGlobalDefault: true },
        { category: 'productCategory', name: 'Professional Consulting Services', code: 'SERV', isGlobalDefault: true },
        { category: 'unitOfMeasurement', name: 'Piece', code: 'PC', isGlobalDefault: true },
        { category: 'unitOfMeasurement', name: 'Hour', code: 'HR', isGlobalDefault: true },
        { category: 'unitOfMeasurement', name: 'License', code: 'LIC', isGlobalDefault: true },
        { category: 'unitOfMeasurement', name: 'Month', code: 'MO', isGlobalDefault: true },
        { category: 'unitOfMeasurement', name: 'Service Unit', code: 'UNIT', isGlobalDefault: true },
      ];
      await MasterConfigItem.insertMany(defaults);
      items = await MasterConfigItem.find(query).sort({ createdAt: -1 });
    }

    res.json(items);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create master record with duplicate & category validation
const createMasterItem = async (req, res) => {
  try {
    const { category, name, code, description, subject, messageBody, variables, stages, isActive } = req.body;

    const existing = await MasterConfigItem.findOne({ category, name });
    if (existing) {
      return res.status(400).json({ message: `Duplicate name "${name}" already exists in category "${category}"` });
    }

    if (code) {
      const existingCode = await MasterConfigItem.findOne({ category, code });
      if (existingCode) {
        return res.status(400).json({ message: `Duplicate code "${code}" already exists in category "${category}"` });
      }
    }

    if (category === 'pipelineTemplate') {
      const validationError = validatePipelineStages(stages);
      if (validationError) {
        return res.status(400).json({ message: validationError });
      }
    }

    const item = await MasterConfigItem.create({
      category,
      name,
      code: code || name.substring(0, 4).toUpperCase(),
      description: description || '',
      subject: subject || '',
      messageBody: messageBody || '',
      variables: variables || [],
      stages: stages || [],
      isActive: isActive !== undefined ? isActive : true,
      isGlobalDefault: false,
    });

    await AuditLog.create({
      actorId: req.admin._id,
      performedBy: req.admin.name,
      action: 'MASTER_CONFIG_CREATED',
      target: `Master [${category}]: ${name}`,
      severity: 'Info',
      ipAddress: req.ip || '127.0.0.1',
      details: `Created new global master configuration record`,
    });

    res.status(201).json(item);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update master item with duplicate & category validation
const updateMasterItem = async (req, res) => {
  try {
    const { name, code, description, subject, messageBody, variables, stages, isActive } = req.body;
    const item = await MasterConfigItem.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Master item not found' });

    if (name && name !== item.name) {
      const existing = await MasterConfigItem.findOne({ category: item.category, name, _id: { $ne: item._id } });
      if (existing) {
        return res.status(400).json({ message: `Duplicate name "${name}" already exists in this category.` });
      }
      item.name = name;
    }

    if (code && code !== item.code) {
      const existingCode = await MasterConfigItem.findOne({ category: item.category, code, _id: { $ne: item._id } });
      if (existingCode) {
        return res.status(400).json({ message: `Duplicate code "${code}" already exists in this category.` });
      }
      item.code = code;
    }

    if (description !== undefined) item.description = description;
    if (subject !== undefined) item.subject = subject;
    if (messageBody !== undefined) item.messageBody = messageBody;
    if (variables !== undefined) item.variables = variables;

    if (item.category === 'pipelineTemplate' && stages) {
      const validationError = validatePipelineStages(stages);
      if (validationError) {
        return res.status(400).json({ message: validationError });
      }
      item.stages = stages;
    }

    if (isActive !== undefined) item.isActive = isActive;

    await item.save();

    await AuditLog.create({
      actorId: req.admin._id,
      performedBy: req.admin.name,
      action: 'MASTER_CONFIG_UPDATED',
      target: `Master [${item.category}]: ${item.name}`,
      severity: 'Info',
      ipAddress: req.ip || '127.0.0.1',
      details: `Updated global master configuration record`,
    });

    res.json(item);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete master item (prevent deletion of global defaults)
const deleteMasterItem = async (req, res) => {
  try {
    const item = await MasterConfigItem.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Master item not found' });

    if (item.isGlobalDefault) {
      return res.status(400).json({ message: 'Protected Master Record: Global default items cannot be deleted. You may deactivate them instead.' });
    }

    await item.deleteOne();

    await AuditLog.create({
      actorId: req.admin._id,
      performedBy: req.admin.name,
      action: 'MASTER_CONFIG_DELETED',
      target: `Master [${item.category}]: ${item.name}`,
      severity: 'Warning',
      ipAddress: req.ip || '127.0.0.1',
      details: `Deleted global master configuration record`,
    });

    res.json({ message: 'Master item deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getMasterItems,
  createMasterItem,
  updateMasterItem,
  deleteMasterItem,
};
