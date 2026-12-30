const AdminUser = require('../models/AdminUser');
const Organization = require('../models/Organization');
const AuditLog = require('../models/AuditLog');

const VALID_PERMISSION_LEVELS = ['No Access', 'Read Only', 'Create & Edit', 'Full Access'];

// Get CRM Executive employees and org-enabled modules for permission management
const getOrgPermissionsData = async (req, res) => {
  try {
    const orgId = req.admin.organizationId?._id || req.admin.organizationId;
    if (!orgId) return res.status(400).json({ message: 'Organization scope missing' });

    const org = await Organization.findById(orgId);
    if (!org) return res.status(404).json({ message: 'Organization not found' });

    // Fetch CRM Executive employees only (Organization Admins manage executive permissions)
    const employees = await AdminUser.find({ organizationId: orgId, role: 'CRMExecutive' })
      .populate('departmentId', 'name code')
      .populate('teamId', 'name code')
      .select('name email employeeId designation role status permissions departmentId teamId');

    res.json({
      employees,
      modulesEnabled: org.modulesEnabled || {},
      permissionLevels: VALID_PERMISSION_LEVELS,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update individual employee module permissions
const updateEmployeePermissions = async (req, res) => {
  try {
    const orgId = req.admin.organizationId?._id || req.admin.organizationId;
    const { employeeId } = req.params;
    const { permissions } = req.body;

    const employee = await AdminUser.findOne({ _id: employeeId, organizationId: orgId });
    if (!employee) return res.status(404).json({ message: 'Employee not found' });

    // Prevent privilege escalation: cannot modify SuperAdmin or OrgAdmin permissions via this endpoint
    if (employee.role !== 'CRMExecutive') {
      return res.status(403).json({ message: 'Privilege Escalation Protection: Granular module permissions can only be configured for CRM Executive employees.' });
    }

    const org = await Organization.findById(orgId);
    const enabledModules = org.modulesEnabled || {};

    // Enforce Super Admin permission ceilings (un-enabled modules default to 'No Access')
    const sanitizedPermissions = {};
    for (const [modKey, level] of Object.entries(permissions || {})) {
      if (enabledModules[modKey] === false) {
        sanitizedPermissions[modKey] = 'No Access';
      } else if (VALID_PERMISSION_LEVELS.includes(level)) {
        sanitizedPermissions[modKey] = level;
      } else {
        sanitizedPermissions[modKey] = 'No Access';
      }
    }

    employee.permissions = sanitizedPermissions;
    await employee.save();

    await AuditLog.create({
      performedBy: req.admin.name,
      action: 'EMPLOYEE_PERMISSIONS_UPDATED',
      organization: org.name,
      target: `Employee Permissions: ${employee.email}`,
      severity: 'Info',
      details: 'Organization Admin updated CRM Executive granular module permissions',
    });

    res.json({ message: 'Employee permissions updated and persisted successfully.', employee });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Reset employee permissions to role defaults (No Access)
const resetEmployeePermissions = async (req, res) => {
  try {
    const orgId = req.admin.organizationId?._id || req.admin.organizationId;
    const { employeeId } = req.params;

    const employee = await AdminUser.findOne({ _id: employeeId, organizationId: orgId });
    if (!employee || employee.role !== 'CRMExecutive') {
      return res.status(404).json({ message: 'CRM Executive employee not found' });
    }

    employee.permissions = {
      dashboard: 'Read Only',
      leads: 'No Access',
      contacts: 'No Access',
      accounts: 'No Access',
      deals: 'No Access',
      tasks: 'No Access',
      quotations: 'No Access',
      finance: 'No Access',
      reports: 'No Access',
    };
    await employee.save();

    res.json({ message: 'Employee permissions reset to default successfully.', employee });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getOrgPermissionsData,
  updateEmployeePermissions,
  resetEmployeePermissions,
};
