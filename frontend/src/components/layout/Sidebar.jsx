import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  Users,
  Shield,
  Sliders,
  Settings,
  Cpu,
  Workflow,
  Link2,
  Bot,
  BarChart3,
  Bell,
  HelpCircle,
  ShieldAlert,
  Activity,
  Database,
  LogOut
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function Sidebar() {
  const { logout, admin } = useAuth();

  const navGroups = [
    {
      group: 'OVERVIEW',
      items: [
        { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
      ],
    },
    {
      group: 'MANAGEMENT',
      items: [
        { to: '/organizations', icon: Building2, label: 'Organizations' },
        { to: '/admins', icon: Users, label: 'Organization Admins' },
        { to: '/users', icon: Users, label: 'User Management' },
        { to: '/roles', icon: Shield, label: 'Roles & Permissions' },
      ],
    },
    {
      group: 'CONFIGURATION',
      items: [
        { to: '/modules', icon: Sliders, label: 'Module Management' },
        { to: '/master-config', icon: Settings, label: 'Master Configuration' },
        { to: '/automation', icon: Workflow, label: 'Automation Management' },
        { to: '/integrations', icon: Link2, label: 'Integrations' },
        { to: '/ai-config', icon: Bot, label: 'AI Configuration' },
      ],
    },
    {
      group: 'MONITORING',
      items: [
        { to: '/reports', icon: BarChart3, label: 'Reports & Analytics' },
        { to: '/notifications', icon: Bell, label: 'Notifications' },
        { to: '/support', icon: HelpCircle, label: 'Support Management' },
        { to: '/audit-logs', icon: ShieldAlert, label: 'Audit Logs' },
        { to: '/health', icon: Activity, label: 'System Health' },
      ],
    },
    {
      group: 'SYSTEM',
      items: [
        { to: '/backups', icon: Database, label: 'Backup & Recovery' },
        { to: '/settings', icon: Settings, label: 'Settings' },
      ],
    },
  ];

  return (
    <aside className="w-68 bg-slate-900 text-slate-300 flex flex-col h-screen border-r border-slate-800 overflow-y-auto">
      <div className="p-5 border-b border-slate-800 flex items-center space-x-3 sticky top-0 bg-slate-900 z-10">
        <div className="bg-indigo-600 text-white p-2.5 rounded-xl font-bold flex items-center justify-center shadow-lg shadow-indigo-600/30">
          <Cpu className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-white font-bold text-base tracking-wide">KGS CRM</h1>
          <p className="text-[11px] text-indigo-400 font-semibold uppercase tracking-wider">Super Admin Portal</p>
        </div>
      </div>

      <div className="flex-1 px-4 py-4 space-y-6">
        {navGroups.map((group, idx) => (
          <div key={idx}>
            <p className="px-3 text-[10px] font-extrabold tracking-wider text-slate-500 uppercase mb-2">
              {group.group}
            </p>
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    className={({ isActive }) =>
                      `flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                        isActive
                          ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                          : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4 flex-shrink-0" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="p-4 border-t border-slate-800 bg-slate-900 sticky bottom-0">
        <div className="bg-slate-800/80 p-3 rounded-xl mb-3 flex items-center space-x-3">
          <div className="w-9 h-9 rounded-full bg-indigo-500/20 text-indigo-400 font-bold flex items-center justify-center text-xs flex-shrink-0">
            {admin?.name?.charAt(0) || 'S'}
          </div>
          <div className="overflow-hidden">
            <p className="text-xs font-bold text-white truncate">{admin?.name || 'Super Admin'}</p>
            <p className="text-[10px] text-indigo-400 font-medium truncate">Platform Administrator</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="w-full flex items-center justify-center space-x-2 px-3 py-2 rounded-xl text-xs font-semibold text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
