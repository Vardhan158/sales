import React, { useEffect } from 'react';
import { Outlet, useNavigate, Link, useLocation } from 'react-router-dom';
import { Building2, LayoutDashboard, Users, Shield, Sliders, Briefcase, BarChart3, Settings, LogOut, CheckCircle2, FileText, DollarSign, Calendar, MessageSquare, Package, Target, Cpu, CheckSquare, Bell, HelpCircle, Activity } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function OrgAdminLayout() {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (admin && admin.role === 'CRMExecutive') {
      navigate('/exec-dashboard', { replace: true });
    }
  }, [admin, navigate]);

  const org = admin?.organization || admin?.organizationId || {};
  const modules = org.modulesEnabled || {};

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navGroups = [
    {
      title: 'Overview',
      items: [{ label: 'Dashboard', path: '/org-admin', icon: LayoutDashboard, enabled: true }]
    },
    {
      title: 'Organization & Team',
      items: [
        { label: 'Organization Profile', path: '/org-admin/profile', icon: Building2, enabled: true },
        { label: 'Employees & Users', path: '/org-admin/employees', icon: Users, enabled: true },
        { label: 'Departments & Teams', path: '/org-admin/departments', icon: Users, enabled: true },
        { label: 'Roles & Permissions', path: '/org-admin/permissions', icon: Shield, enabled: true },
      ]
    },
    {
      title: 'Business Configuration',
      items: [
        { label: 'Pipelines & Lead Sources', path: '/org-admin/config', icon: Sliders, enabled: true },
        { label: 'Assignment & Automation', path: '/org-admin/automation', icon: Cpu, enabled: modules.automation !== false, badge: 'Coming Soon' },
        { label: 'Approval Management', path: '/org-admin/approvals', icon: CheckSquare, enabled: false, badge: 'Coming Soon' },
        { label: 'Tax & Currencies', path: '/org-admin/tax-currency', icon: DollarSign, enabled: false, badge: 'Coming Soon' },
      ]
    },
    {
      title: 'CRM Operations',
      items: [
        { label: 'Leads & Contacts', path: '/org-admin/leads', icon: Briefcase, enabled: modules.leads !== false, badge: 'Coming Soon' },
        { label: 'Accounts', path: '/org-admin/accounts', icon: Building2, enabled: modules.accounts !== false, badge: 'Coming Soon' },
        { label: 'Customer Management', path: '/org-admin/customers', icon: Users, enabled: modules.customers !== false, badge: 'Coming Soon' },
        { label: 'Deals & Pipeline', path: '/org-admin/deals', icon: BarChart3, enabled: modules.deals !== false, badge: 'Coming Soon' },
        { label: 'Tasks & Follow-ups', path: '/org-admin/tasks', icon: CheckCircle2, enabled: modules.tasks !== false, badge: 'Coming Soon' },
        { label: 'Communication', path: '/org-admin/communication', icon: MessageSquare, enabled: modules.communication !== false, badge: 'Coming Soon' },
        { label: 'Calendar', path: '/org-admin/calendar', icon: Calendar, enabled: modules.calendar !== false, badge: 'Coming Soon' },
        { label: 'Products & Services', path: '/org-admin/products', icon: Package, enabled: modules.products !== false },
        { label: 'Quotations', path: '/org-admin/quotations', icon: FileText, enabled: modules.quotations !== false, badge: 'Coming Soon' },
        { label: 'Finance & Invoices', path: '/org-admin/finance', icon: DollarSign, enabled: modules.finance !== false, badge: 'Coming Soon' },
        { label: 'Campaigns', path: '/org-admin/campaigns', icon: Target, enabled: modules.marketing !== false, badge: 'Coming Soon' },
      ]
    },
    {
      title: 'Monitoring & Support',
      items: [
        { label: 'Notifications', path: '/org-admin/notifications', icon: Bell, enabled: true },
        { label: 'Support Tickets', path: '/org-admin/support', icon: HelpCircle, enabled: true },
        { label: 'Audit Logs', path: '/org-admin/audit-logs', icon: Activity, enabled: true },
      ]
    },
    {
      title: 'Reports & Settings',
      items: [
        { label: 'Sales Reports', path: '/org-admin/reports-sales', icon: BarChart3, enabled: modules.reports !== false, badge: 'Coming Soon' },
        { label: 'Financial Reports', path: '/org-admin/reports-finance', icon: DollarSign, enabled: modules.reports !== false, badge: 'Coming Soon' },
        { label: 'Workspace Settings', path: '/org-admin/settings', icon: Settings, enabled: true },
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <header className="bg-slate-900 border-b border-slate-800 px-6 py-4 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-bold shadow-lg shadow-indigo-600/30">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-extrabold text-base text-white tracking-wide">KGS CRM — Organization Workspace</h1>
            <p className="text-xs text-slate-400">Tenant: <span className="text-indigo-400 font-semibold">{org.name || 'Workspace'}</span> ({org.code || 'ORG'})</p>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <div className="text-right">
            <div className="text-xs font-bold text-white">{admin?.name}</div>
            <div className="text-[10px] text-slate-400 font-mono">
              <span className="text-indigo-400 font-bold">Organization Admin</span> • {admin?.designation || 'Administrator'}
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="p-2.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 rounded-xl border border-rose-500/20 transition-all flex items-center space-x-1.5 text-xs font-semibold"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <aside className="w-72 bg-slate-900/60 border-r border-slate-800 p-4 space-y-6 overflow-y-auto flex-shrink-0 max-h-[calc(100vh-73px)] sticky top-[73px]">
          {navGroups.map((group, idx) => (
            <div key={idx} className="space-y-1.5">
              <p className="px-3 text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">{group.title}</p>
              {group.items.map((item, itemIdx) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={itemIdx}
                    to={item.enabled ? item.path : '#'}
                    onClick={(e) => !item.enabled && e.preventDefault()}
                    className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                      !item.enabled ? 'opacity-40 cursor-not-allowed bg-slate-900/40 text-slate-500' :
                      isActive ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30' : 'text-slate-300 hover:bg-slate-800/60'
                    }`}
                  >
                    <div className="flex items-center space-x-2.5">
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </div>
                    {item.badge ? (
                      <span className="text-[9px] bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 px-1.5 py-0.5 rounded">{item.badge}</span>
                    ) : !item.enabled ? (
                      <span className="text-[9px] bg-rose-500/10 text-rose-400 border border-rose-500/20 px-1.5 py-0.5 rounded">Disabled</span>
                    ) : null}
                  </Link>
                );
              })}
            </div>
          ))}
        </aside>

        <main className="flex-1 p-8 bg-slate-950 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
