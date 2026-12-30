import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

export default function SuperAdminLayout() {
  const location = useLocation();

  const getTitle = () => {
    switch (location.pathname) {
      case '/':
        return 'Dashboard Overview';
      case '/organizations':
        return 'Organization Management';
      case '/admins':
        return 'Admin Users Management';
      case '/modules':
        return 'Platform Configurations & Module Access';
      case '/audit-logs':
        return 'System Audit Logs & Security';
      default:
        return 'Super Admin Portal';
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar title={getTitle()} />
        <main className="flex-1 overflow-y-auto p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
