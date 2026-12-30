import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './components/auth/Login';
import OrgLogin from './components/auth/OrgLogin';
import ActivateAccount from './components/auth/ActivateAccount';
import SuperAdminLayout from './components/layout/SuperAdminLayout';
import OrgAdminLayout from './components/layout/OrgAdminLayout';
import ExecLayout from './components/layout/ExecLayout';
import DashboardOverview from './components/dashboard/DashboardOverview';
import OrgAdminDashboard from './components/dashboard/OrgAdminDashboard';
import ExecDashboard from './components/dashboard/ExecDashboard';
import OrgList from './components/organizations/OrgList';
import OrgProfile from './components/organizations/OrgProfile';
import AdminManagement from './components/admins/AdminManagement';
import ModuleAccessControl from './components/modules/ModuleAccessControl';
import AuditLogs from './components/security/AuditLogs';
import DepartmentsTeams from './components/management/DepartmentsTeams';
import EmployeeManagement from './components/management/EmployeeManagement';
import OrgPermissions from './components/management/OrgPermissions';
import ProductsServices from './components/management/ProductsServices';

// Auth Profile & Security
import ProfileSettings from './components/auth/ProfileSettings';

// New expansion components
import UserManagement from './components/management/UserManagement';
import RolesPermissions from './components/management/RolesPermissions';
import MasterConfig from './components/system/MasterConfig';
import AutomationManagement from './components/system/AutomationManagement';
import Integrations from './components/system/Integrations';
import AIConfiguration from './components/system/AIConfiguration';
import ReportsAnalytics from './components/monitoring/ReportsAnalytics';
import NotificationsPanel from './components/monitoring/NotificationsPanel';
import SupportManagement from './components/monitoring/SupportManagement';
import SystemHealth from './components/monitoring/SystemHealth';
import BackupRecovery from './components/system/BackupRecovery';

function ProtectedRoute({ children }) {
  const { admin, loading } = useAuth();

  if (loading) {
    return <div className="h-screen flex items-center justify-center bg-slate-900 text-white font-medium">Loading KGS CRM...</div>;
  }

  if (!admin) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/org-login" element={<OrgLogin />} />
          <Route path="/activate" element={<ActivateAccount />} />

          {/* Organization Admin Workspace */}
          <Route
            path="/org-admin"
            element={
              <ProtectedRoute>
                <OrgAdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<OrgAdminDashboard />} />
            <Route path="profile" element={<OrgProfile />} />
            <Route path="departments" element={<DepartmentsTeams />} />
            <Route path="employees" element={<EmployeeManagement />} />
            <Route path="permissions" element={<OrgPermissions />} />
            <Route path="products" element={<ProductsServices />} />
          </Route>

          {/* CRM Executive Workspace */}
          <Route
            path="/exec-dashboard"
            element={
              <ProtectedRoute>
                <ExecLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<ExecDashboard />} />
          </Route>

          {/* Super Admin Portal */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <SuperAdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<DashboardOverview />} />
            <Route path="organizations" element={<OrgList />} />
            <Route path="admins" element={<AdminManagement />} />
            <Route path="users" element={<UserManagement />} />
            <Route path="roles" element={<RolesPermissions />} />
            <Route path="modules" element={<ModuleAccessControl />} />
            <Route path="master-config" element={<MasterConfig />} />
            <Route path="automation" element={<AutomationManagement />} />
            <Route path="integrations" element={<Integrations />} />
            <Route path="ai-config" element={<AIConfiguration />} />
            <Route path="reports" element={<ReportsAnalytics />} />
            <Route path="notifications" element={<NotificationsPanel />} />
            <Route path="support" element={<SupportManagement />} />
            <Route path="audit-logs" element={<AuditLogs />} />
            <Route path="health" element={<SystemHealth />} />
            <Route path="backups" element={<BackupRecovery />} />
            <Route path="settings" element={<ProfileSettings />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}
