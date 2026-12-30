const AdminUser = require('../models/AdminUser');
const Lead = require('../models/Lead');
const Deal = require('../models/Deal');
const TaskItem = require('../models/TaskItem');
const Quotation = require('../models/Quotation');
const Invoice = require('../models/Invoice');
const Campaign = require('../models/Campaign');
const AuditLog = require('../models/AuditLog');

const getOrgDashboardStats = async (req, res) => {
  try {
    const orgId = req.admin.organizationId?._id || req.admin.organizationId;
    if (!orgId) {
      return res.status(400).json({ message: 'Organization scope missing for administrator' });
    }

    const employeesCount = await AdminUser.countDocuments({ organizationId: orgId });
    const activeUsersCount = await AdminUser.countDocuments({ organizationId: orgId, status: 'Active' });

    const totalLeads = await Lead.countDocuments({ organizationId: orgId });
    const qualifiedLeads = await Lead.countDocuments({ organizationId: orgId, status: 'Qualified' });

    const deals = await Deal.find({ organizationId: orgId });
    const totalDeals = deals.length;
    const pipelineValue = deals.reduce((sum, d) => sum + (d.value || 0), 0);

    const campaignsCount = await Campaign.countDocuments({ organizationId: orgId });
    const pendingTasksCount = await TaskItem.countDocuments({ organizationId: orgId, status: 'Pending' });
    const quotationsCount = await Quotation.countDocuments({ organizationId: orgId });

    const invoices = await Invoice.find({ organizationId: orgId });
    const totalInvoices = invoices.length;
    const outstandingBalances = invoices.reduce((sum, i) => sum + (i.outstandingBalance || 0), 0);
    const totalPaymentsReceived = invoices.reduce((sum, i) => sum + ((i.amount || 0) - (i.outstandingBalance || 0)), 0);

    const orgName = req.admin.organizationId?.name || 'Workspace';
    const recentActivities = await AuditLog.find({ organization: orgName }).sort({ createdAt: -1 }).limit(10);

    res.json({
      metrics: {
        employees: employeesCount,
        activeUsers: activeUsersCount,
        leads: totalLeads,
        qualifiedLeads,
        deals: totalDeals,
        pipelineValue,
        campaigns: campaignsCount,
        pendingTasks: pendingTasksCount,
        quotations: quotationsCount,
        invoices: totalInvoices,
        outstandingBalances,
        paymentsReceived: totalPaymentsReceived,
      },
      recentActivities,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getOrgDashboardStats };
