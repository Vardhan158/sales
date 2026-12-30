const AdminUser = require('../models/AdminUser');
const Organization = require('../models/Organization');
const Department = require('../models/Department');
const Team = require('../models/Team');
const AuditLog = require('../models/AuditLog');
const { sendEmail } = require('../utils/mailer');
const crypto = require('crypto');

const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

// Get Organization Employees (Restricted to authorized admins)
const getOrgEmployees = async (req, res) => {
  try {
    const orgId = req.admin.organizationId?._id || req.admin.organizationId;
    if (!orgId) return res.status(400).json({ message: 'Organization scope missing' });

    const { search, status, department, team, page = 1, limit = 10 } = req.query;
    let query = { organizationId: orgId };

    if (status && status !== 'All') query.status = status;
    if (department && department !== 'All') query.departmentId = department;
    if (team && team !== 'All') query.teamId = team;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { employeeId: { $regex: search, $options: 'i' } },
        { designation: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const employees = await AdminUser.find(query)
      .populate('departmentId', 'name code')
      .populate('teamId', 'name code')
      .select('-invitationToken -invitationExpires -password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const totalCount = await AdminUser.countDocuments(query);
    const departments = await Department.find({ organizationId: orgId, isActive: true });
    const teams = await Team.find({ organizationId: orgId, isActive: true });

    res.json({
      employees,
      departments,
      teams,
      pagination: {
        total: totalCount,
        page: parseInt(page),
        pages: Math.ceil(totalCount / parseInt(limit))
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create Employee
const createOrgEmployee = async (req, res) => {
  try {
    const orgId = req.admin.organizationId?._id || req.admin.organizationId;
    const org = await Organization.findById(orgId);
    if (!org) return res.status(404).json({ message: 'Organization not found' });

    if (org.currentUsers >= org.maxUsers) {
      return res.status(400).json({ message: `Organization user seat limit reached (${org.currentUsers}/${org.maxUsers}). Cannot add new employee.` });
    }

    const { name, email, mobileNumber, designation, departmentId, teamId, joiningDate } = req.body;

    const exists = await AdminUser.findOne({ email });
    if (exists) {
      return res.status(400).json({ message: 'Employee email already registered on platform.' });
    }

    let deptName = 'Sales';
    if (departmentId) {
      const dept = await Department.findOne({ _id: departmentId, organizationId: orgId });
      if (dept) deptName = dept.name;
    }

    const invitationToken = crypto.randomBytes(32).toString('hex');

    const emailResult = await sendEmail({
      to: email,
      subject: `Welcome to KGS CRM - ${org.name}`,
      html: `
        <div style="font-family:sans-serif;padding:20px;color:#333;">
          <h2>KGS CRM Enterprise - Employee Onboarding</h2>
          <p>Hello <strong>${name}</strong>,</p>
          <p>You have been provisioned as a CRM Executive for <strong>${org.name}</strong>.</p>
          <p>Click the secure link below to activate your account, verify your email, and set your password:</p>
          <p style="margin:20px 0;">
            <a href="${FRONTEND_URL}/activate?token=${invitationToken}" style="background:#4f46e5;color:#fff;padding:12px 24px;text-decoration:none;border-radius:8px;font-weight:bold;">Activate Account</a>
          </p>
          <p style="color:#666;font-size:12px;">This secure invitation link will expire in 48 hours.</p>
        </div>
      `,
    });

    if (!emailResult.success) {
      return res.status(500).json({ message: `SMTP Delivery Failed: ${emailResult.error}` });
    }

    const employee = await AdminUser.create({
      organizationId: orgId,
      name,
      email,
      mobileNumber: mobileNumber || '',
      designation: designation || 'CRM Executive',
      department: deptName,
      departmentId: departmentId || null,
      teamId: teamId || null,
      role: 'CRMExecutive',
      status: 'PendingInvitation',
      joiningDate: joiningDate ? new Date(joiningDate) : new Date(),
      invitationToken,
      invitationExpires: Date.now() + 48 * 60 * 60 * 1000,
    });

    if (teamId) {
      await Team.findByIdAndUpdate(teamId, { $addToSet: { members: employee._id } });
    }

    org.currentUsers += 1;
    await org.save();

    await AuditLog.create({
      performedBy: req.admin.name,
      action: 'EMPLOYEE_CREATED',
      organization: org.name,
      target: `Employee: ${email} (${employee.employeeId})`,
      severity: 'Info',
      details: 'Created CRM Executive employee and dispatched Brevo activation email',
    });

    res.status(201).json({ message: 'Employee created and activation invitation sent successfully via Brevo SMTP.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update Employee
const updateOrgEmployee = async (req, res) => {
  try {
    const orgId = req.admin.organizationId?._id || req.admin.organizationId;
    const employee = await AdminUser.findOne({ _id: req.params.id, organizationId: orgId });
    if (!employee) return res.status(404).json({ message: 'Employee not found' });

    const { name, email, mobileNumber, designation, departmentId, teamId, joiningDate } = req.body;
    if (name) employee.name = name;
    if (email) employee.email = email;
    if (mobileNumber !== undefined) employee.mobileNumber = mobileNumber;
    if (designation) employee.designation = designation;
    if (departmentId !== undefined) employee.departmentId = departmentId || null;
    if (teamId !== undefined) {
      if (employee.teamId && employee.teamId.toString() !== teamId) {
        await Team.findByIdAndUpdate(employee.teamId, { $pull: { members: employee._id } });
      }
      employee.teamId = teamId || null;
      if (teamId) {
        await Team.findByIdAndUpdate(teamId, { $addToSet: { members: employee._id } });
      }
    }
    if (joiningDate) employee.joiningDate = new Date(joiningDate);

    await employee.save();
    res.json(employee);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Resend Invitation
const resendEmployeeInvitation = async (req, res) => {
  try {
    const orgId = req.admin.organizationId?._id || req.admin.organizationId;
    const employee = await AdminUser.findOne({ _id: req.params.id, organizationId: orgId, status: 'PendingInvitation' }).populate('organizationId', 'name');
    if (!employee) return res.status(404).json({ message: 'Eligible pending employee not found' });

    const invitationToken = crypto.randomBytes(32).toString('hex');

    const emailResult = await sendEmail({
      to: employee.email,
      subject: `Reminder: Welcome to KGS CRM - ${employee.organizationId?.name || 'Organization'}`,
      html: `
        <div style="font-family:sans-serif;padding:20px;color:#333;">
          <h2>KGS CRM Enterprise - Invitation Reminder</h2>
          <p>Hello <strong>${employee.name}</strong>,</p>
          <p>Here is your fresh secure invitation link to activate your CRM Executive account:</p>
          <p style="margin:20px 0;">
            <a href="${FRONTEND_URL}/activate?token=${invitationToken}" style="background:#4f46e5;color:#fff;padding:12px 24px;text-decoration:none;border-radius:8px;font-weight:bold;">Activate Account</a>
          </p>
          <p style="color:#666;font-size:12px;">This secure invitation link will expire in 48 hours.</p>
        </div>
      `,
    });

    if (!emailResult.success) {
      return res.status(500).json({ message: `SMTP Delivery Failed: ${emailResult.error}` });
    }

    employee.invitationToken = invitationToken;
    employee.invitationExpires = Date.now() + 48 * 60 * 60 * 1000;
    await employee.save();

    res.json({ message: 'Invitation email successfully resent via Brevo SMTP.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update Employee Status (Self-suspension & last-active-admin protection)
const updateEmployeeStatus = async (req, res) => {
  try {
    const orgId = req.admin.organizationId?._id || req.admin.organizationId;
    const { status } = req.body;

    if (req.admin._id.toString() === req.params.id) {
      return res.status(400).json({ message: 'Security Policy: You cannot suspend or deactivate your own administrator account.' });
    }

    const employee = await AdminUser.findOne({ _id: req.params.id, organizationId: orgId });
    if (!employee) return res.status(404).json({ message: 'Employee not found' });

    if (employee.status === 'PendingInvitation' && status === 'Active') {
      return res.status(400).json({ message: 'Security Policy: Pending invitation accounts must complete secure email activation rather than manual status bypass.' });
    }

    if (status === 'Inactive' || status === 'Locked') {
      const activeAdminsCount = await AdminUser.countDocuments({
        organizationId: orgId,
        status: 'Active',
        role: 'OrgAdmin',
        _id: { $ne: employee._id }
      });
      if (activeAdminsCount === 0 && employee.role === 'OrgAdmin') {
        return res.status(400).json({ message: 'Business Rule Violation: Cannot deactivate the last active Organization Administrator without assigning a replacement.' });
      }
    }

    employee.status = status;
    if (status === 'Inactive' || status === 'Locked') {
      employee.activeSessions = [];
    }
    await employee.save();

    res.json(employee);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete Employee (Self-deletion & last-active-admin protection)
const deleteOrgEmployee = async (req, res) => {
  try {
    const orgId = req.admin.organizationId?._id || req.admin.organizationId;

    if (req.admin._id.toString() === req.params.id) {
      return res.status(400).json({ message: 'Security Policy: You cannot delete your own administrator account.' });
    }

    const employee = await AdminUser.findOne({ _id: req.params.id, organizationId: orgId });
    if (!employee) return res.status(404).json({ message: 'Employee not found' });

    if (employee.status === 'Active' && employee.role === 'OrgAdmin') {
      const activeAdminsCount = await AdminUser.countDocuments({
        organizationId: orgId,
        status: 'Active',
        role: 'OrgAdmin',
        _id: { $ne: employee._id }
      });
      if (activeAdminsCount === 0) {
        return res.status(400).json({ message: 'Business Rule Violation: Cannot delete the last active Organization Administrator without a replacement.' });
      }
    }

    if (employee.teamId) {
      await Team.findByIdAndUpdate(employee.teamId, { $pull: { members: employee._id } });
    }

    await employee.deleteOne();

    const org = await Organization.findById(orgId);
    if (org && org.currentUsers > 0) {
      org.currentUsers -= 1;
      await org.save();
    }

    res.json({ message: 'Employee removed successfully.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getOrgEmployees,
  createOrgEmployee,
  updateOrgEmployee,
  resendEmployeeInvitation,
  updateEmployeeStatus,
  deleteOrgEmployee,
};
