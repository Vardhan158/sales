const AdminUser = require('../models/AdminUser');
const Organization = require('../models/Organization');
const AuditLog = require('../models/AuditLog');
const { sendEmail } = require('../utils/mailer');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const VALID_ROLES = ['SuperAdmin', 'OrgAdmin', 'CRMExecutive'];
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

// @desc    Get all admin users across all organizations with search & filters
const getAllAdmins = async (req, res) => {
  try {
    const { search, organization, role, department, status, page = 1, limit = 10 } = req.query;
    let query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { employeeId: { $regex: search, $options: 'i' } },
      ];
    }
    if (organization && organization !== 'All') query.organizationId = organization;
    if (role && role !== 'All') query.role = role;
    if (department && department !== 'All') query.department = department;
    if (status && status !== 'All') query.status = status;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const users = await AdminUser.find(query).populate('organizationId', 'name domain status code').select('-invitationToken -invitationExpires').sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit));
    const totalCount = await AdminUser.countDocuments(query);

    res.json({
      users,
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

// @desc    Create Organization Admin (Secure invitation flow & Brevo API email delivery)
const createAdmin = async (req, res) => {
  try {
    const { organizationId, name, email, mobileNumber, designation, department, role, permissions } = req.body;

    const assignedRole = role || 'OrgAdmin';
    if (!VALID_ROLES.includes(assignedRole)) {
      return res.status(400).json({ message: `Invalid system role: "${assignedRole}". Allowed roles are Super Admin, Organization Admin, and CRM Executive.` });
    }

    const org = await Organization.findById(organizationId);
    if (!org) {
      return res.status(404).json({ message: 'Selected organization not found' });
    }

    const adminExists = await AdminUser.findOne({ email });
    if (adminExists) {
      return res.status(400).json({ message: 'Admin email already registered on platform' });
    }

    const invitationToken = crypto.randomBytes(32).toString('hex');

    const emailResult = await sendEmail({
      to: email,
      subject: `Invitation to KGS CRM - ${org.name}`,
      html: `
        <div style="font-family:sans-serif;padding:20px;color:#333;">
          <h2>Welcome to KGS CRM Enterprise</h2>
          <p>Hello <strong>${name}</strong>,</p>
          <p>You have been invited as an Organization Administrator for <strong>${org.name}</strong>.</p>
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

    const admin = await AdminUser.create({
      organizationId,
      name,
      email,
      mobileNumber: mobileNumber || '',
      designation: designation || 'Organization Administrator',
      department: department || 'Management',
      role: assignedRole,
      status: 'PendingInvitation',
      permissions: permissions || { manageUsers: true, manageBilling: true, manageSettings: true, viewAnalytics: true },
      invitationToken,
      invitationExpires: Date.now() + 48 * 60 * 60 * 1000,
    });

    await AuditLog.create({
      actorId: req.admin._id,
      performedBy: req.admin.name,
      action: 'ADMIN_CREATED',
      target: `Admin: ${email} (${org.name})`,
      severity: 'Info',
      ipAddress: req.ip || '127.0.0.1',
      details: `Created organization admin and dispatched Brevo email (Message ID: ${emailResult.messageId})`,
    });

    res.status(201).json({ message: `Organization admin created and invitation email successfully delivered via Brevo (Accepted: ${emailResult.accepted?.join(', ') || email}).` });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update Admin details
const updateAdmin = async (req, res) => {
  try {
    const { name, email, mobileNumber, designation, department, role, permissions } = req.body;

    if (role && !VALID_ROLES.includes(role)) {
      return res.status(400).json({ message: `Invalid system role: "${role}". Allowed roles are Super Admin, Organization Admin, and CRM Executive.` });
    }

    const admin = await AdminUser.findById(req.params.id);
    if (!admin) return res.status(404).json({ message: 'Admin user not found' });

    if (name) admin.name = name;
    if (email) admin.email = email;
    if (mobileNumber !== undefined) admin.mobileNumber = mobileNumber;
    if (designation) admin.designation = designation;
    if (department) admin.department = department;
    if (role) admin.role = role;
    if (permissions) admin.permissions = { ...admin.permissions, ...permissions };

    await admin.save();

    await AuditLog.create({
      actorId: req.admin._id,
      performedBy: req.admin.name,
      action: 'ADMIN_UPDATED',
      target: `Admin: ${admin.email}`,
      severity: 'Info',
      ipAddress: req.ip || '127.0.0.1',
      details: 'Updated organization administrator details and role validation',
    });

    res.json(admin);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Resend Invitation via Brevo (Invalidating old token & issuing fresh one)
const resendInvitation = async (req, res) => {
  try {
    const admin = await AdminUser.findById(req.params.id).populate('organizationId', 'name');
    if (!admin) return res.status(404).json({ message: 'Admin user not found' });

    const invitationToken = crypto.randomBytes(32).toString('hex');

    const emailResult = await sendEmail({
      to: admin.email,
      subject: `Reminder: Invitation to KGS CRM - ${admin.organizationId?.name || 'Organization'}`,
      html: `
        <div style="font-family:sans-serif;padding:20px;color:#333;">
          <h2>KGS CRM Enterprise - Invitation Reminder</h2>
          <p>Hello <strong>${admin.name}</strong>,</p>
          <p>Here is your fresh secure invitation link to activate your administrator account (previous token invalidated):</p>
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

    admin.invitationToken = invitationToken; // invalidates old token
    admin.invitationExpires = Date.now() + 48 * 60 * 60 * 1000;
    await admin.save();

    await AuditLog.create({
      actorId: req.admin._id,
      performedBy: req.admin.name,
      action: 'ADMIN_INVITATION_RESENT',
      target: `Admin: ${admin.email}`,
      severity: 'Info',
      ipAddress: req.ip || '127.0.0.1',
      details: `Invalidated previous token, issued fresh token, and resent activation email via Brevo (Message ID: ${emailResult.messageId})`,
    });

    res.json({ message: `Previous invitation token invalidated, fresh invitation successfully sent and delivered via Brevo (Accepted: ${emailResult.accepted?.join(', ') || admin.email}).` });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Activate Admin Account (Single-use token clearance & password setup)
const activateAdminAccount = async (req, res) => {
  try {
    const { token, password } = req.body;
    const admin = await AdminUser.findOne({
      invitationToken: token,
      invitationExpires: { $gt: Date.now() },
    });

    if (!admin) {
      return res.status(400).json({ message: 'Invalid or expired invitation token.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    admin.password = hashedPassword;
    admin.status = 'Active';
    admin.invitationToken = undefined; // single-use token clearance
    admin.invitationExpires = undefined;
    await admin.save();

    res.json({ message: 'Account activated successfully. You may now log in.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update admin status
const updateAdminStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const admin = await AdminUser.findById(req.params.id);
    if (!admin) {
      return res.status(404).json({ message: 'Admin user not found' });
    }

    if (admin.status === 'PendingInvitation' && status === 'Active') {
      return res.status(400).json({ message: 'Security Policy: Pending invitation accounts must complete secure email activation rather than manual status bypass.' });
    }

    if (status === 'Inactive' || status === 'Locked') {
      const activeAdminsCount = await AdminUser.countDocuments({
        organizationId: admin.organizationId,
        status: 'Active',
        _id: { $ne: admin._id }
      });
      if (activeAdminsCount === 0) {
        return res.status(400).json({ message: 'Business Rule Violation: Cannot deactivate or lock the last active administrator without assigning a replacement.' });
      }
    }

    admin.status = status;
    await admin.save();

    res.json(admin);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteAdmin = async (req, res) => {
  try {
    const admin = await AdminUser.findById(req.params.id);
    if (!admin) return res.status(404).json({ message: 'Admin user not found' });

    const activeAdminsCount = await AdminUser.countDocuments({
      organizationId: admin.organizationId,
      status: 'Active',
      _id: { $ne: admin._id }
    });
    if (activeAdminsCount === 0) {
      return res.status(400).json({ message: 'Business Rule Violation: Cannot delete the last active administrator without a replacement.' });
    }

    await admin.deleteOne();
    res.json({ message: 'Admin user removed successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getAllAdmins, createAdmin, updateAdmin, resendInvitation, activateAdminAccount, updateAdminStatus, deleteAdmin };
