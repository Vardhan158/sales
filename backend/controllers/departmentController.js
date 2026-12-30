const Department = require('../models/Department');
const Team = require('../models/Team');
const AdminUser = require('../models/AdminUser');
const MasterConfigItem = require('../models/MasterConfigItem');
const AuditLog = require('../models/AuditLog');

// Get Departments & Teams with search, status filters & employee counts
const getDepartmentsAndTeams = async (req, res) => {
  try {
    const orgId = req.admin.organizationId?._id || req.admin.organizationId;
    if (!orgId) return res.status(400).json({ message: 'Organization scope missing' });

    const { search, status } = req.query;
    let deptQuery = { organizationId: orgId };
    let teamQuery = { organizationId: orgId };

    if (status && status !== 'All') {
      deptQuery.isActive = status === 'Active';
      teamQuery.isActive = status === 'Active';
    }
    if (search) {
      deptQuery.$or = [
        { name: { $regex: search, $options: 'i' } },
        { code: { $regex: search, $options: 'i' } },
      ];
      teamQuery.$or = [
        { name: { $regex: search, $options: 'i' } },
        { code: { $regex: search, $options: 'i' } },
      ];
    }

    const departmentsRaw = await Department.find(deptQuery).sort({ createdAt: -1 });
    const teams = await Team.find(teamQuery)
      .populate('departmentId', 'name code isActive')
      .populate('teamLeaderId', 'name email role')
      .populate('members', 'name email role')
      .sort({ createdAt: -1 });

    const employees = await AdminUser.find({ organizationId: orgId }).select('name email role designation status');

    const departments = departmentsRaw.map(d => {
      const deptTeams = teams.filter(t => t.departmentId?._id?.toString() === d._id.toString());
      const memberSet = new Set();
      deptTeams.forEach(t => {
        (t.members || []).forEach(m => memberSet.add(m._id.toString()));
        if (t.teamLeaderId) memberSet.add(t.teamLeaderId._id.toString());
      });
      return {
        ...d.toObject(),
        employeeCount: memberSet.size,
        teamsCount: deptTeams.length
      };
    });

    res.json({ departments, teams, employees });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create Department
const createDepartment = async (req, res) => {
  try {
    const orgId = req.admin.organizationId?._id || req.admin.organizationId;
    const { masterDepartmentId, description, isActive } = req.body;

    if (!masterDepartmentId) {
      return res.status(400).json({ message: 'Please select a department from Master Configuration.' });
    }

    const masterItem = await MasterConfigItem.findById(masterDepartmentId);
    if (!masterItem || masterItem.category !== 'department') {
      return res.status(400).json({ message: 'Invalid master department selection.' });
    }
    if (!masterItem.isActive) {
      return res.status(400).json({ message: `Department "${masterItem.name}" is inactive in Master Configuration.` });
    }

    const exists = await Department.findOne({ organizationId: orgId, $or: [{ masterDepartmentId }, { name: masterItem.name }] });
    if (exists) {
      return res.status(400).json({ message: `Department "${masterItem.name}" is already assigned to this organization.` });
    }

    const dept = await Department.create({
      organizationId: orgId,
      masterDepartmentId,
      name: masterItem.name,
      code: masterItem.code || masterItem.name.substring(0, 4).toUpperCase(),
      description: description || masterItem.description || '',
      isActive: isActive !== undefined ? isActive : true,
    });

    await AuditLog.create({
      performedBy: req.admin.name,
      action: 'DEPARTMENT_CREATED',
      organization: req.admin.organizationId?.name,
      target: `Department: ${masterItem.name}`,
      severity: 'Info',
      details: 'Assigned department from Super Admin Master Configuration',
    });

    res.status(201).json(dept);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update Department
const updateDepartment = async (req, res) => {
  try {
    const orgId = req.admin.organizationId?._id || req.admin.organizationId;
    const dept = await Department.findOne({ _id: req.params.id, organizationId: orgId });
    if (!dept) return res.status(404).json({ message: 'Department not found' });

    const { description, isActive } = req.body;
    if (description !== undefined) dept.description = description;
    if (isActive !== undefined) {
      dept.isActive = isActive;
      if (!isActive) {
        // Also deactivate associated teams if department is deactivated
        await Team.updateMany({ departmentId: dept._id }, { isActive: false });
      }
    }

    await dept.save();
    res.json(dept);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete Department
const deleteDepartment = async (req, res) => {
  try {
    const orgId = req.admin.organizationId?._id || req.admin.organizationId;
    const dept = await Department.findOne({ _id: req.params.id, organizationId: orgId });
    if (!dept) return res.status(404).json({ message: 'Department not found' });

    const teamCount = await Team.countDocuments({ departmentId: dept._id });
    if (teamCount > 0) {
      return res.status(400).json({ message: `Cannot delete department "${dept.name}" because it is referenced by ${teamCount} active team(s).` });
    }

    await dept.deleteOne();
    res.json({ message: 'Department removed successfully.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create Team (Prevent duplicate team names within same department, enforce active department check)
const createTeam = async (req, res) => {
  try {
    const orgId = req.admin.organizationId?._id || req.admin.organizationId;
    const { name, departmentId, description, teamLeaderId, members, isActive } = req.body;

    const dept = await Department.findOne({ _id: departmentId, organizationId: orgId });
    if (!dept || !dept.isActive) {
      return res.status(400).json({ message: 'Cannot assign teams to an inactive or non-existent department.' });
    }

    const exists = await Team.findOne({ organizationId: orgId, departmentId, name });
    if (exists) {
      return res.status(400).json({ message: `Team "${name}" already exists within the "${dept.name}" department.` });
    }

    if (teamLeaderId) {
      const leader = await AdminUser.findOne({ _id: teamLeaderId, organizationId: orgId });
      if (!leader || (leader.role !== 'OrgAdmin' && leader.role !== 'CRMExecutive' && leader.role !== 'SuperAdmin')) {
        return res.status(400).json({ message: 'Team leader must be an active employee within the same organization with valid role.' });
      }
    }

    let memberIds = [];
    if (Array.isArray(members) && members.length > 0) {
      const validMembers = await AdminUser.find({ _id: { $in: members }, organizationId: orgId });
      memberIds = validMembers.map(m => m._id);
    }

    const team = await Team.create({
      organizationId: orgId,
      departmentId,
      name,
      description: description || '',
      teamLeaderId: teamLeaderId || null,
      members: memberIds,
      isActive: isActive !== undefined ? isActive : true,
    });

    await AuditLog.create({
      performedBy: req.admin.name,
      action: 'TEAM_CREATED',
      organization: req.admin.organizationId?.name,
      target: `Team: ${name}`,
      severity: 'Info',
      details: 'Created organization team',
    });

    res.status(201).json(team);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update Team (Edit functionality, activate/deactivate, prevent assigning members if team is inactive)
const updateTeam = async (req, res) => {
  try {
    const orgId = req.admin.organizationId?._id || req.admin.organizationId;
    const team = await Team.findOne({ _id: req.params.id, organizationId: orgId });
    if (!team) return res.status(404).json({ message: 'Team not found' });

    const { name, departmentId, description, teamLeaderId, members, isActive } = req.body;

    if (isActive === false && team.isActive) {
      team.isActive = false;
      await team.save();
      return res.json(team);
    }

    const targetDeptId = departmentId || team.departmentId;
    if (departmentId) {
      const dept = await Department.findOne({ _id: departmentId, organizationId: orgId });
      if (!dept || !dept.isActive) {
        return res.status(400).json({ message: 'Cannot assign team to an inactive or non-existent department.' });
      }
      team.departmentId = departmentId;
    }

    if (name && (name !== team.name || targetDeptId.toString() !== team.departmentId.toString())) {
      const dup = await Team.findOne({ organizationId: orgId, departmentId: targetDeptId, name, _id: { $ne: team._id } });
      if (dup) return res.status(400).json({ message: `Team "${name}" already exists within this department.` });
      team.name = name;
    }

    if (description !== undefined) team.description = description;

    if (teamLeaderId !== undefined) {
      if (teamLeaderId) {
        const leader = await AdminUser.findOne({ _id: teamLeaderId, organizationId: orgId });
        if (!leader) return res.status(400).json({ message: 'Team leader not found in organization.' });
      }
      team.teamLeaderId = teamLeaderId || null;
    }

    if (members) {
      const validMembers = await AdminUser.find({ _id: { $in: members }, organizationId: orgId });
      team.members = validMembers.map(m => m._id);
    }

    if (isActive !== undefined) team.isActive = isActive;

    await team.save();
    res.json(team);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete Team (Prevent deletion if referenced by members)
const deleteTeam = async (req, res) => {
  try {
    const orgId = req.admin.organizationId?._id || req.admin.organizationId;
    const team = await Team.findOne({ _id: req.params.id, organizationId: orgId });
    if (!team) return res.status(404).json({ message: 'Team not found' });

    if (team.members && team.members.length > 0) {
      return res.status(400).json({ message: `Cannot delete team "${team.name}" because it has ${team.members.length} assigned member(s).` });
    }

    await team.deleteOne();
    res.json({ message: 'Team removed successfully.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getDepartmentsAndTeams,
  createDepartment,
  updateDepartment,
  deleteDepartment,
  createTeam,
  updateTeam,
  deleteTeam,
};
