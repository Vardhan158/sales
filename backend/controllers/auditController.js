const AuditLog = require('../models/AuditLog');
const crypto = require('crypto');

// Get audit logs with comprehensive filters & server-side pagination
const getAuditLogs = async (req, res) => {
  try {
    const { search, organization, user, module, action, severity, startDate, endDate, page = 1, limit = 15 } = req.query;
    let query = {};

    if (search) {
      query.$or = [
        { performedBy: { $regex: search, $options: 'i' } },
        { action: { $regex: search, $options: 'i' } },
        { target: { $regex: search, $options: 'i' } },
        { eventId: { $regex: search, $options: 'i' } },
      ];
    }
    if (organization && organization !== 'All') query.organization = organization;
    if (user && user !== 'All') query.performedBy = user;
    if (module && module !== 'All') query.module = module;
    if (action && action !== 'All') query.action = action;
    if (severity && severity !== 'All') query.severity = severity;
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const logs = await AuditLog.find(query).sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit));
    const totalCount = await AuditLog.countDocuments(query);

    res.json({
      logs,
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

// Verify Tamper-Evident Hash Chain Integrity & audit verification action
const verifyAuditIntegrity = async (req, res) => {
  try {
    const logs = await AuditLog.find({}).sort({ createdAt: 1 });
    let isValid = true;
    let verifiedCount = 0;
    let expectedPreviousHash = '0000000000000000000000000000000000000000000000000000000000000000';

    for (const log of logs) {
      if (log.previousHash !== expectedPreviousHash) {
        isValid = false;
        break;
      }
      const payload = `${log.previousHash}:${log.eventId}:${log.createdAt.toISOString()}:${log.action}:${log.performedBy}`;
      const computedHash = crypto.createHash('sha256').update(payload).digest('hex');
      if (log.hash !== computedHash) {
        isValid = false;
        break;
      }
      expectedPreviousHash = log.hash;
      verifiedCount += 1;
    }

    // Audit the integrity verification action
    await AuditLog.create({
      actorId: req.admin._id,
      performedBy: req.admin.name,
      action: 'AUDIT_INTEGRITY_VERIFIED',
      module: 'Security',
      target: 'SHA-256 Hash Chain',
      severity: isValid ? 'Info' : 'Critical',
      result: isValid ? 'Success' : 'Failure',
      ipAddress: req.ip || '127.0.0.1',
      details: `Executed tamper-evident hash chain integrity verification. Result: ${isValid ? 'PASSED' : 'FAILED'}`,
    });

    res.json({
      isValid,
      verifiedCount,
      message: isValid ? `Integrity check PASSED: All ${verifiedCount} audit records verified against cryptographic hash-chain.` : 'Integrity check FAILED: Tampering detected in audit log trail.'
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Audit Export action
const exportAuditLogs = async (req, res) => {
  try {
    await AuditLog.create({
      actorId: req.admin._id,
      performedBy: req.admin.name,
      action: 'AUDIT_LOGS_EXPORTED',
      module: 'Security',
      target: 'Audit Trail Report',
      severity: 'Warning',
      result: 'Success',
      ipAddress: req.ip || '127.0.0.1',
      details: 'Super Admin exported authorized audit log data report.',
    });
    res.json({ message: 'Export audited successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getAuditLogs, verifyAuditIntegrity, exportAuditLogs };
