const jwt = require('jsonwebtoken');
const SuperAdmin = require('../models/SuperAdmin');
const AdminUser = require('../models/AdminUser');
const Organization = require('../models/Organization');

const protectSuperAdmin = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      if (!token || token === '[object Object]' || token.split('.').length !== 3) {
        return res.status(401).json({ message: 'Not authorized, malformed or invalid token format' });
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'kgs_super_admin_secret_key_2025');

      const admin = await SuperAdmin.findById(decoded.id).select('-password');
      if (!admin) {
        return res.status(401).json({ message: 'Not authorized, admin not found' });
      }

      const sessionExists = admin.activeSessions.some(s => s.token === token);
      if (!sessionExists) {
        return res.status(401).json({ message: 'Session invalidated or revoked server-side' });
      }

      req.admin = { ...admin.toObject(), userType: 'SuperAdmin' };
      return next();
    } catch (error) {
      console.error('JWT Verification Error:', error.message);
      return res.status(401).json({ message: 'Not authorized, token failed' });
    }
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }
};

// Unified protection middleware supporting both SuperAdmin and AdminUser
const protectAdmin = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      if (!token || token === '[object Object]' || token.split('.').length !== 3) {
        return res.status(401).json({ message: 'Not authorized, malformed or invalid token format' });
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'kgs_super_admin_secret_key_2025');

      // 1. Try SuperAdmin
      let admin = await SuperAdmin.findById(decoded.id).select('-password');
      if (admin) {
        const sessionExists = (admin.activeSessions || []).some(s => s.token === token);
        if (!sessionExists) {
          return res.status(401).json({ message: 'Session invalidated or revoked server-side' });
        }
        req.admin = { ...admin.toObject(), userType: 'SuperAdmin', role: 'SuperAdmin' };
        return next();
      }

      // 2. Try AdminUser
      admin = await AdminUser.findById(decoded.id).populate('organizationId').select('-password');
      if (admin) {
        if (admin.status !== 'Active') {
          return res.status(403).json({ message: 'Account is inactive or locked.' });
        }
        const sessionExists = (admin.activeSessions || []).some(s => s.token === token);
        if (!sessionExists) {
          return res.status(401).json({ message: 'Session invalidated or revoked server-side' });
        }
        req.admin = { ...admin.toObject(), userType: 'OrgAdmin' };
        return next();
      }

      return res.status(401).json({ message: 'Not authorized, admin not found' });
    } catch (error) {
      console.error('JWT Verification Error:', error.message);
      return res.status(401).json({ message: 'Not authorized, token failed' });
    }
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }
};

// Role enforcement middleware
const checkRole = (allowedRoles) => {
  return (req, res, next) => {
    if (!req.admin || !allowedRoles.includes(req.admin.role)) {
      return res.status(403).json({ message: `Access denied: Role "${req.admin?.role || 'Unknown'}" is not authorized for this operation.` });
    }
    next();
  };
};

// Granular module permission middleware enforcing No Access, Read Only, Create & Edit, Full Access & Super Admin ceilings
const checkModulePermission = (moduleName, requiredAction) => {
  return async (req, res, next) => {
    try {
      if (!req.admin) {
        return res.status(401).json({ message: 'Not authorized' });
      }

      if (req.admin.role === 'SuperAdmin' || req.admin.role === 'OrgAdmin') {
        return next();
      }

      const orgId = req.admin.organizationId?._id || req.admin.organizationId;
      if (orgId) {
        const org = await Organization.findById(orgId);
        if (org && org.modulesEnabled && org.modulesEnabled[moduleName] === false) {
          return res.status(403).json({ message: `Access denied: Module "${moduleName}" is disabled by Super Admin for this organization.` });
        }
      }

      const permissions = req.admin.permissions || {};
      const level = permissions[moduleName] || 'No Access';

      if (level === 'No Access') {
        return res.status(403).json({ message: `Access denied: You have "No Access" to module "${moduleName}".` });
      }

      if (requiredAction === 'read') {
        return next();
      }

      if (requiredAction === 'write') {
        if (level === 'Read Only') {
          return res.status(403).json({ message: `Access denied: "Read Only" permission does not permit creation or updates for module "${moduleName}".` });
        }
        return next();
      }

      if (requiredAction === 'delete') {
        if (level === 'Read Only' || level === 'Create & Edit') {
          return res.status(403).json({ message: `Access denied: Deletion requires "Full Access" permission for module "${moduleName}".` });
        }
        return next();
      }

      return next();
    } catch (error) {
      return res.status(500).json({ message: error.message });
    }
  };
};

const checkModuleAccess = (moduleName) => {
  return async (req, res, next) => {
    try {
      const orgId = req.headers['x-organization-id'] || req.query.organizationId || req.body.organizationId;
      if (!orgId) {
        return next();
      }
      const org = await Organization.findById(orgId);
      if (!org) {
        return res.status(404).json({ message: 'Organization workspace not found' });
      }
      if (org.status === 'Suspended' || org.status === 'Archived') {
        return res.status(403).json({ message: 'Access denied: Organization workspace is suspended or archived.' });
      }
      if (org.modulesEnabled && org.modulesEnabled[moduleName] === false) {
        return res.status(403).json({ message: `Access denied: Module "${moduleName}" is disabled for this organization.` });
      }
      return next();
    } catch (error) {
      return res.status(500).json({ message: error.message });
    }
  };
};

module.exports = { protectSuperAdmin, protectAdmin, checkRole, checkModulePermission, checkModuleAccess };
