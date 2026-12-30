import React, { useEffect } from 'react';
import { Outlet, useNavigate, Link, useLocation } from 'react-router-dom';
import { UserCheck, LayoutDashboard, Briefcase, Building2, BarChart3, CheckCircle2, FileText, DollarSign, Target, Bell, HelpCircle, Activity, LogOut, Shield, Users, Calendar, Package } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const MODULE_CONFIG = [
  { key: 'dashboard', label: 'Dashboard', path: '/exec-dashboard', icon: LayoutDashboard, implemented: true },
  { key: 'leads', label: 'Leads & Contacts', path: '/exec-dashboard/leads', icon: Briefcase, implemented: false, badge: 'Coming Soon' },
  { key: 'contacts', label: 'Contacts', path: '/exec-dashboard/contacts', icon: Users, implemented: false, badge: 'Coming Soon' },
  { key: 'accounts', label: 'Accounts', path: '/exec-dashboard/accounts', icon: Building2, implemented: false, badge: 'Coming Soon' },
  { key: 'deals', label: 'Deals & Pipeline', path: '/exec-dashboard/deals', icon: BarChart3, implemented: false, badge: 'Coming Soon' },
  { key: 'tasks', label: 'Tasks & Follow-ups', path: '/exec-dashboard/tasks', icon: CheckCircle2, implemented: false, badge: 'Coming Soon' },
  { key: 'calendar', label: 'Calendar', path: '/exec-dashboard/calendar', icon: Calendar, implemented: false, badge: 'Coming Soon' },
  { key: 'products', label: 'Products & Services', path: '/exec-dashboard/products', icon: Package, implemented: false, badge: 'Coming Soon' },
  { key: 'quotations', label: 'Quotations', path: '/exec-dashboard/quotations', icon: FileText, implemented: false, badge: 'Coming Soon' },
  { key: 'finance', label: 'Finance & Invoices', path: '/exec-dashboard/finance', icon: DollarSign, implemented: false, badge: 'Coming Soon' },
  { key: 'customers', label: 'Customer Management', path: '/exec-dashboard/customers', icon: Users, implemented: false, badge: 'Coming Soon' },
  { key: 'marketing', label: 'Campaigns', path: '/exec-dashboard/campaigns', icon: Target, implemented: false, badge: 'Coming Soon' },
  { key: 'reports', label: 'Reports & Analytics', path: '/exec-dashboard/reports', icon: BarChart3, implemented: false, badge: 'Coming Soon' },
];

export default function ExecLayout() {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const org = admin?.organization || admin?.organizationId || {};
  const orgModules = org.modulesEnabled || {};
  const userPermissions = admin?.permissions || {};

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Filter modules: Must be enabled by Super Admin AND employee permission level !== 'No Access'
  const allowedModules = MODULE_CONFIG.filter(mod => {
    if (mod.key === 'dashboard') return true;
    const isOrgEnabled = orgModules[mod.key] !== false;
    const permLevel = userPermissions[mod.key] || 'No Access';
    return isOrgEnabled && permLevel !== 'No Access';
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <header className="bg-slate-900 border-b border-slate-800 px-6 py-4 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white font-bold shadow-lg shadow-emerald-600/30">
            <UserCheck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-extrabold text-base text-white tracking-wide">KGS CRM — CRM Executive Portal</h1>
            <p className="text-xs text-slate-400">Organization: <span className="text-emerald-400 font-semibold">{org.name || 'Workspace'}</span></p>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <div className="text-right">
            <div className="text-xs font-bold text-white">{admin?.name}</div>
            <div className="text-[10px] text-slate-400 font-mono">
              <span className="text-emerald-400 font-bold">CRM Executive</span> • {admin?.designation || 'Executive'} ({admin?.employeeId || 'EMP'})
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
        <aside className="w-72 bg-slate-900/60 border-r border-slate-800 p-4 space-y-2 overflow-y-auto flex-shrink-0 max-h-[calc(100vh-73px)] sticky top-[73px]">
          <p className="px-3 text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-2">Authorized Modules</p>
          {allowedModules.map((item, idx) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            const permLevel = userPermissions[item.key] || (item.key === 'dashboard' ? 'Read Only' : 'No Access');
            return (
              <Link
                key={idx}
                to={item.implemented ? item.path : '#'}
                onClick={(e) => !item.implemented && e.preventDefault()}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  isActive ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30' : 'text-slate-300 hover:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center space-x-2.5">
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </div>
                <div className="flex items-center space-x-1.5">
                  {item.badge && <span className="text-[9px] bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 px-1.5 py-0.5 rounded">{item.badge}</span>}
                  <span className="text-[9px] bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded font-mono">
                    {permLevel}
                  </span>
                </div>
              </Link>
            );
          })}
        </aside>

        <main className="flex-1 p-8 bg-slate-950 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
