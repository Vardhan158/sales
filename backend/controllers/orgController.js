const Organization = require('../models/Organization');
const AdminUser = require('../models/AdminUser');
const AuditLog = require('../models/AuditLog');

const validateModuleDependencies = (modules) => {
  if (!modules) return null;
  modules.dashboard = true; // mandatory core

  if (modules.deals && !modules.leads) {
    return 'Dependency Error: Deal Pipeline requires Lead Management to be enabled first.';
  }
  if (modules.quotations && (!modules.products || !modules.deals)) {
    return 'Dependency Error: Quotations require Products & Services and Deal Pipeline to be enabled.';
  }
  if (modules.finance && !modules.accounts) {
    return 'Dependency Error: Finance & Invoices requires Accounts module to be enabled.';
  }
  if (modules.ai && !modules.leads) {
    return 'Dependency Error: AI Intelligence requires Lead Management module to be enabled.';
  }
  return null;
};

// @desc    Get all organizations with search, filters, status counts & pagination
const getOrganizations = async (req, res) => {
  try {
    const { search, status, page = 1, limit = 10 } = req.query;
    let query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { domain: { $regex: search, $options: 'i' } },
        { code: { $regex: search, $options: 'i' } },
        { adminEmail: { $regex: search, $options: 'i' } },
      ];
    }
    if (status && status !== 'All') {
      query.status = status;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const organizations = await Organization.find(query).sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit));
    const totalCount = await Organization.countDocuments(query);

    const totalOrgs = await Organization.countDocuments();
    const activeOrgs = await Organization.countDocuments({ status: 'Active' });
    const suspendedOrgs = await Organization.countDocuments({ status: 'Suspended' });
    const trialOrgs = await Organization.countDocuments({ status: 'Trial' });
    const archivedOrgs = await Organization.countDocuments({ status: 'Archived' });
    const draftOrgs = await Organization.countDocuments({ status: 'Draft' });
    const pendingOrgs = await Organization.countDocuments({ status: 'Pending Activation' });

    res.json({
      organizations,
      pagination: {
        total: totalCount,
        page: parseInt(page),
        pages: Math.ceil(totalCount / parseInt(limit))
      },
      metrics: {
        total: totalOrgs,
        active: activeOrgs,
        suspended: suspendedOrgs,
        trial: trialOrgs,
        archived: archivedOrgs,
        draft: draftOrgs,
        pendingActivation: pendingOrgs,
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get Organization Admin's own organization profile
const getMyOrgProfile = async (req, res) => {
  try {
    const orgId = req.admin.organizationId?._id || req.admin.organizationId;
    if (!orgId) return res.status(404).json({ message: 'Organization scope missing for administrator' });

    const org = await Organization.findById(orgId);
    if (!org) return res.status(404).json({ message: 'Organization profile not found' });
    res.json(org);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update Organization Admin's own organization profile
const updateMyOrgProfile = async (req, res) => {
  try {
    const orgId = req.admin.organizationId?._id || req.admin.organizationId;
    if (!orgId) return res.status(404).json({ message: 'Organization scope missing for administrator' });

    const org = await Organization.findById(orgId);
    if (!org) return res.status(404).json({ message: 'Organization profile not found' });

    const { name, logoUrl, industry, orgType, adminEmail, contactNumber, domain, address, country, state, city, timeZone, defaultCurrency } = req.body;

    if (name) org.name = name;
    if (logoUrl !== undefined) org.logoUrl = logoUrl;
    if (industry) org.industry = industry;
    if (orgType) org.orgType = orgType;
    if (adminEmail) org.adminEmail = adminEmail;
    if (contactNumber !== undefined) org.contactNumber = contactNumber;
    if (domain) org.domain = domain;
    if (address !== undefined) org.address = address;
    if (country) org.country = country;
    if (state) org.state = state;
    if (city) org.city = city;
    if (timeZone) org.timeZone = timeZone;
    if (defaultCurrency) org.defaultCurrency = defaultCurrency;

    await org.save();

    await AuditLog.create({
      actorId: req.admin._id,
      performedBy: req.admin.name,
      action: 'ORG_PROFILE_UPDATED',
      organization: org.name,
      target: `Organization Profile: ${org.name}`,
      severity: 'Info',
      ipAddress: req.ip || '127.0.0.1',
      details: 'Organization Admin updated tenant profile settings',
    });

    res.json({ message: 'Organization profile updated successfully.', org });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new organization
const createOrganization = async (req, res) => {
  try {
    const {
      name,
      domain,
      adminEmail,
      adminName,
      orgType,
      industry,
      contactNumber,
      address,
      country,
      state,
      city,
      timeZone,
      defaultCurrency,
      logoUrl,
      maxUsers,
      modulesEnabled
    } = req.body;

    const orgExists = await Organization.findOne({ domain });
    if (orgExists) {
      return res.status(400).json({ message: 'Organization domain already exists' });
    }

    if (modulesEnabled) {
      const depError = validateModuleDependencies(modulesEnabled);
      if (depError) return res.status(400).json({ message: depError });
    }

    const org = await Organization.create({
      name,
      domain,
      adminEmail,
      adminName,
      orgType: orgType || 'SME',
      industry: industry || 'Information Technology',
      contactNumber: contactNumber || '+1-555-0199',
      address: address || '123 Business Rd',
      country: country || 'Canada',
      state: state || 'Ontario',
      city: city || 'Toronto',
      timeZone: timeZone || 'UTC-5 (Eastern)',
      defaultCurrency: defaultCurrency || 'US Dollar (USD)',
      logoUrl: logoUrl || '',
      maxUsers: maxUsers || 50,
      modulesEnabled: modulesEnabled || { dashboard: true, leads: true, contacts: true, accounts: true, deals: true },
      status: 'Pending Activation',
      expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
    });

    await AdminUser.create({
      organizationId: org._id,
      name: adminName,
      email: adminEmail,
      role: 'OrgAdmin',
      status: 'PendingInvitation',
    });

    await AuditLog.create({
      actorId: req.admin._id,
      performedBy: req.admin.name,
      action: 'ORG_CREATED',
      target: `Organization: ${org.name} (${org.code})`,
      severity: 'Info',
      ipAddress: req.ip || '127.0.0.1',
      details: `Provisioned organization in Pending Activation status`,
    });

    res.status(201).json(org);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single organization details
const getOrganizationById = async (req, res) => {
  try {
    const org = await Organization.findById(req.params.id);
    if (!org) {
      return res.status(404).json({ message: 'Organization not found' });
    }
    const admins = await AdminUser.find({ organizationId: org._id });
    const activityLogs = await AuditLog.find({ target: { $regex: org.name, $options: 'i' } }).sort({ createdAt: -1 }).limit(10);

    res.json({ org, admins, activityLogs });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update organization with module dependency validation
const updateOrganization = async (req, res) => {
  try {
    const org = await Organization.findById(req.params.id);
    if (!org) {
      return res.status(404).json({ message: 'Organization not found' });
    }

    if (req.body.modulesEnabled) {
      const depError = validateModuleDependencies(req.body.modulesEnabled);
      if (depError) return res.status(400).json({ message: depError });
      org.modulesEnabled = { ...org.modulesEnabled, ...req.body.modulesEnabled };
    }

    org.name = req.body.name || org.name;
    org.domain = req.body.domain || org.domain;
    org.orgType = req.body.orgType || org.orgType;
    org.industry = req.body.industry || org.industry;
    org.contactNumber = req.body.contactNumber || org.contactNumber;
    org.address = req.body.address || org.address;
    org.country = req.body.country || org.country;
    org.state = req.body.state || org.state;
    org.city = req.body.city || org.city;
    org.timeZone = req.body.timeZone || org.timeZone;
    org.defaultCurrency = req.body.defaultCurrency || org.defaultCurrency;
    org.logoUrl = req.body.logoUrl !== undefined ? req.body.logoUrl : org.logoUrl;
    org.maxUsers = req.body.maxUsers !== undefined ? req.body.maxUsers : org.maxUsers;

    const updatedOrg = await org.save();

    await AuditLog.create({
      actorId: req.admin._id,
      performedBy: req.admin.name,
      action: 'ORG_UPDATED',
      target: `Organization: ${updatedOrg.name}`,
      severity: 'Info',
      ipAddress: req.ip || '127.0.0.1',
      details: 'Updated organization settings and module configurations with dependency checks',
    });

    res.json(updatedOrg);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Lifecycle status change (Draft, Pending Activation, Active, Suspended, Trial, Archived)
const changeOrgStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const org = await Organization.findById(req.params.id);
    if (!org) {
      return res.status(404).json({ message: 'Organization not found' });
    }

    if (status === 'Active') {
      if (!org.modulesEnabled?.dashboard || !org.modulesEnabled?.leads) {
        return res.status(400).json({ message: 'Activation Error: Organization must have Dashboard and Lead Management modules enabled before activation.' });
      }
      const activeAdminCount = await AdminUser.countDocuments({ organizationId: org._id, status: 'Active' });
      const anyAdminCount = await AdminUser.countDocuments({ organizationId: org._id });
      if (anyAdminCount === 0) {
        return res.status(400).json({ message: 'Activation Error: Organization must have at least one designated administrator before activation.' });
      }
    }

    org.status = status;
    await org.save();

    if (status === 'Suspended' || status === 'Archived') {
      await AdminUser.updateMany({ organizationId: org._id }, { status: 'Locked' });
    } else if (status === 'Active') {
      await AdminUser.updateMany({ organizationId: org._id }, { status: 'Active' });
    }

    await AuditLog.create({
      actorId: req.admin._id,
      performedBy: req.admin.name,
      action: status === 'Suspended' ? 'ORG_SUSPENDED' : status === 'Archived' ? 'ORG_ARCHIVED' : status === 'Active' ? 'ORG_ACTIVATED' : 'ORG_STATUS_CHANGED',
      target: `Organization: ${org.name} (${org.code})`,
      severity: status === 'Suspended' || status === 'Archived' ? 'Warning' : 'Info',
      ipAddress: req.ip || '127.0.0.1',
      details: `Organization lifecycle status updated to ${status}.`,
    });

    res.json(org);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete organization
const deleteOrganization = async (req, res) => {
  try {
    const org = await Organization.findById(req.params.id);
    if (!org) {
      return res.status(404).json({ message: 'Organization not found' });
    }

    await AdminUser.deleteMany({ organizationId: org._id });
    await org.deleteOne();

    await AuditLog.create({
      actorId: req.admin._id,
      performedBy: req.admin.name,
      action: 'ORG_DELETED',
      target: `Organization: ${org.name} (${org.code})`,
      severity: 'Critical',
      ipAddress: req.ip || '127.0.0.1',
      details: 'Permanently deleted organization workspace',
    });

    res.json({ message: 'Organization removed successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getOrganizations,
  getMyOrgProfile,
  updateMyOrgProfile,
  createOrganization,
  getOrganizationById,
  updateOrganization,
  changeOrgStatus,
  deleteOrganization,
};
