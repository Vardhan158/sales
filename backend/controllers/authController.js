const SuperAdmin = require('../models/SuperAdmin');
const AdminUser = require('../models/AdminUser');
const AuditLog = require('../models/AuditLog');
const { sendEmail } = require('../utils/mailer');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'kgs_super_admin_secret_key_2025', {
    expiresIn: '30d',
  });
};

// @desc    Unified login for Super Admin, Organization Admin, and CRM Executive
const loginUnified = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Check SuperAdmin collection
    let admin = await SuperAdmin.findOne({ email });
    if (admin && (await bcrypt.compare(password, admin.password))) {
      const token = generateToken(admin._id);
      admin.lastLogin = new Date();
      if (!admin.activeSessions) admin.activeSessions = [];
      admin.activeSessions.push({ token, ipAddress: req.ip || '127.0.0.1' });
      await admin.save();

      await AuditLog.create({
        actorId: admin._id,
        performedBy: admin.name,
        action: 'SUPER_ADMIN_LOGIN',
        target: `SuperAdmin: ${admin.email}`,
        severity: 'Info',
        ipAddress: req.ip || '127.0.0.1',
        details: 'Successful login as Super Admin',
      });

      return res.json({
        _id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
        token,
      });
    }

    // 2. Check AdminUser collection (Organization Admin / CRM Executive)
    admin = await AdminUser.findOne({ email }).populate('organizationId');
    if (admin) {
      if (!admin.password) {
        return res.status(401).json({ message: 'Account password has not been set. Please use the secure email invitation link to activate your account and set your password.' });
      }
      if (admin.status === 'PendingInvitation') {
        return res.status(400).json({ message: 'Account pending activation. Please use the secure email invitation link.' });
      }
      if (admin.status === 'Inactive' || admin.status === 'Locked') {
        return res.status(403).json({ message: 'Account is inactive or locked. Contact Super Admin.' });
      }
      if (admin.organizationId && (admin.organizationId.status === 'Suspended' || admin.organizationId.status === 'Archived')) {
        return res.status(403).json({ message: 'Access denied: Organization workspace is suspended or archived.' });
      }

      if (await bcrypt.compare(password, admin.password)) {
        const token = generateToken(admin._id);
        admin.lastLogin = new Date();
        if (!admin.activeSessions) admin.activeSessions = [];
        admin.activeSessions.push({ token, ipAddress: req.ip || '127.0.0.1' });
        await admin.save();

        await AuditLog.create({
          performedBy: admin.name,
          action: 'ORG_ADMIN_LOGIN',
          organization: admin.organizationId?.name,
          target: `Admin: ${admin.email}`,
          severity: 'Info',
          ipAddress: req.ip || '127.0.0.1',
          details: `Successful login as ${admin.role}`,
        });

        return res.json({
          _id: admin._id,
          name: admin.name,
          email: admin.email,
          role: admin.role,
          designation: admin.designation,
          organization: admin.organizationId,
          token,
        });
      }
    }

    return res.status(401).json({ message: 'Invalid email or password' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Logout (Server-side session invalidation)
const logoutSuperAdmin = async (req, res) => {
  try {
    const token = req.headers.authorization.split(' ')[1];
    let admin = await SuperAdmin.findById(req.admin._id);
    if (admin) {
      admin.activeSessions = admin.activeSessions.filter(s => s.token !== token);
      await admin.save();
    } else {
      admin = await AdminUser.findById(req.admin._id);
      if (admin) {
        admin.activeSessions = (admin.activeSessions || []).filter(s => s.token !== token);
        await admin.save();
      }
    }
    res.json({ message: 'Logged out successfully, session invalidated server-side' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Forgot Password
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    let admin = await SuperAdmin.findOne({ email });
    let isSuper = true;

    if (!admin) {
      admin = await AdminUser.findOne({ email });
      isSuper = false;
    }

    if (!admin) {
      return res.json({ message: 'If the email exists, a password reset verification code has been sent via Brevo.' });
    }

    const resetToken = crypto.randomInt(100000, 999999).toString();
    admin.resetPasswordToken = resetToken;
    admin.resetPasswordExpires = Date.now() + 15 * 60 * 1000;
    await admin.save();

    await sendEmail({
      to: admin.email,
      subject: 'Password Reset Verification - KGS CRM',
      html: `
        <div style="font-family:sans-serif;padding:20px;color:#333;">
          <h2>Password Reset Verification</h2>
          <p>Hello <strong>${admin.name}</strong>,</p>
          <p>Your secure password reset verification code is:</p>
          <h1 style="color:#4f46e5;font-size:32px;letter-spacing:4px;">${resetToken}</h1>
          <p style="color:#666;font-size:12px;">This code will expire in 15 minutes and is valid for single use only.</p>
        </div>
      `,
    });

    res.json({ message: 'Password reset verification code sent successfully via Brevo.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Reset Password with OTP
const resetPassword = async (req, res) => {
  try {
    const { email, token, newPassword } = req.body;
    let admin = await SuperAdmin.findOne({
      email,
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: Date.now() },
    });
    let isSuper = true;

    if (!admin) {
      admin = await AdminUser.findOne({
        email,
        resetPasswordToken: token,
        resetPasswordExpires: { $gt: Date.now() },
      });
      isSuper = false;
    }

    if (!admin) {
      return res.status(400).json({ message: 'Invalid or expired password reset verification code.' });
    }

    admin.password = await bcrypt.hash(newPassword, 10);
    admin.resetPasswordToken = undefined;
    admin.resetPasswordExpires = undefined;
    admin.status = 'Active';
    admin.activeSessions = [];
    await admin.save();

    res.json({ message: 'Password reset successful. All active sessions terminated.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Change Password
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    let admin = await SuperAdmin.findById(req.admin._id);
    if (!admin) admin = await AdminUser.findById(req.admin._id);

    if (!admin || !(await bcrypt.compare(currentPassword, admin.password))) {
      return res.status(400).json({ message: 'Current password is incorrect' });
    }

    admin.password = await bcrypt.hash(newPassword, 10);
    admin.activeSessions = [];
    await admin.save();

    res.json({ message: 'Password changed successfully. Active sessions terminated.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Unified Get Profile with organization population matching login response
const getUnifiedProfile = async (req, res) => {
  try {
    let token = req.headers.authorization;
    if (token && token.startsWith('Bearer')) {
      token = token.split(' ')[1];
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'kgs_super_admin_secret_key_2025');

    // 1. Check SuperAdmin
    let admin = await SuperAdmin.findById(decoded.id).select('-password');
    if (admin) {
      const sessionExists = (admin.activeSessions || []).some(s => s.token === token);
      if (!sessionExists) {
        return res.status(401).json({ message: 'Session revoked or invalid' });
      }
      return res.json({ ...admin.toObject(), userType: 'SuperAdmin' });
    }

    // 2. Check AdminUser with populated organizationId
    let adminUser = await AdminUser.findById(decoded.id).populate('organizationId').select('-password');
    if (adminUser) {
      if (adminUser.status !== 'Active') {
        return res.status(403).json({ message: 'Account inactive or locked' });
      }
      const sessionExists = (adminUser.activeSessions || []).some(s => s.token === token);
      if (!sessionExists) {
        return res.status(401).json({ message: 'Session revoked or invalid' });
      }
      return res.json({
        ...adminUser.toObject(),
        organization: adminUser.organizationId,
        userType: 'OrgAdmin'
      });
    }

    return res.status(404).json({ message: 'User not found' });
  } catch (error) {
    return res.status(401).json({ message: 'Token failed or expired' });
  }
};

// Get Active Sessions
const getActiveSessions = async (req, res) => {
  try {
    const admin = await SuperAdmin.findById(req.admin._id) || await AdminUser.findById(req.admin._id);
    res.json(admin.activeSessions || []);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Revoke Session
const revokeSession = async (req, res) => {
  try {
    const { sessionId } = req.params;
    let admin = await SuperAdmin.findById(req.admin._id) || await AdminUser.findById(req.admin._id);
    admin.activeSessions = (admin.activeSessions || []).filter(s => s._id.toString() !== sessionId);
    await admin.save();
    res.json({ message: 'Session revoked successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Revoke All Sessions
const revokeAllSessions = async (req, res) => {
  try {
    let admin = await SuperAdmin.findById(req.admin._id) || await AdminUser.findById(req.admin._id);
    admin.activeSessions = [];
    await admin.save();
    res.json({ message: 'All active sessions revoked' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  loginSuperAdmin: loginUnified,
  loginOrgAdmin: loginUnified,
  logoutSuperAdmin,
  forgotPassword,
  resetPassword,
  changePassword,
  getSuperAdminProfile: getUnifiedProfile,
  getOrgAdminProfile: getUnifiedProfile,
  getActiveSessions,
  revokeSession,
  revokeAllSessions,
};
