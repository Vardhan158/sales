import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import {
  Building2,
  Users,
  ShieldAlert,
  Activity,
  CheckCircle2,
  AlertTriangle,
  Server,
  Database,
  Cpu,
  Link2,
  LifeBuoy
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function DashboardOverview() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const { data } = await API.get('/system/dashboard-stats');
        setStats(data);
      } catch (err) {
        console.error('Failed to load dashboard stats:', err);
        setError('Failed to load live dashboard telemetry from backend.');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) {
    return <div className="flex items-center justify-center h-64 text-slate-500 font-medium">Loading live platform metrics from MongoDB...</div>;
  }

  if (error) {
    return (
      <div className="bg-rose-50 border border-rose-200 text-rose-700 p-6 rounded-2xl flex items-center space-x-3 text-sm font-semibold">
        <AlertTriangle className="w-5 h-5 flex-shrink-0" />
        <span>{error}</span>
      </div>
    );
  }

  const { metrics, systemServices, recentOrganizations, recentActivities } = stats;

  return (
    <div className="space-y-8 max-w-7xl">
      {/* 1. Platform Overview Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-[11px] font-bold text-slate-400 uppercase">Total Orgs</p>
          <h3 className="text-2xl font-extrabold text-slate-900 mt-1">{metrics.totalOrganizations}</h3>
          <span className="text-[10px] text-emerald-600 font-semibold mt-1 block">Active: {metrics.activeOrganizations}</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-[11px] font-bold text-slate-400 uppercase">Active Orgs</p>
          <h3 className="text-2xl font-extrabold text-emerald-600 mt-1">{metrics.activeOrganizations}</h3>
          <span className="text-[10px] text-slate-500 mt-1 block">Fully operational</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-[11px] font-bold text-slate-400 uppercase">Org Admins</p>
          <h3 className="text-2xl font-extrabold text-slate-900 mt-1">{metrics.totalOrgAdmins}</h3>
          <span className="text-[10px] text-indigo-600 font-semibold mt-1 block">Tenant controllers</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-[11px] font-bold text-slate-400 uppercase">Total Users</p>
          <h3 className="text-2xl font-extrabold text-slate-900 mt-1">{metrics.totalUsers}</h3>
          <span className="text-[10px] text-slate-500 mt-1 block">Reconciled from DB</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-[11px] font-bold text-slate-400 uppercase">Active Users</p>
          <h3 className="text-2xl font-extrabold text-indigo-600 mt-1">{metrics.activeUsers}</h3>
          <span className="text-[10px] text-emerald-600 font-semibold mt-1 block">Online recently</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-[11px] font-bold text-slate-400 uppercase">Support Tickets</p>
          <h3 className="text-2xl font-extrabold text-amber-600 mt-1">{metrics.openSupportTickets}</h3>
          <span className="text-[10px] text-amber-600 font-semibold mt-1 block">Open requests</span>
        </div>
      </div>

      {/* 2. System Services Status (with amber/red color coding for disconnected services) */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center">
          <Server className="w-5 h-5 mr-2 text-indigo-600" /> System Services Status
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {Object.entries(systemServices).map(([service, status]) => {
            const isHealthy = status === 'Connected' || status === 'Running' || status === 'Healthy';
            return (
              <div key={service} className="p-4 rounded-xl border border-slate-100 bg-slate-50/60 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 capitalize">{service.replace(/([A-Z])/g, ' $1')}</span>
                <span className={`px-2.5 py-1 rounded-full text-xs font-semibold flex items-center ${
                  isHealthy ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                }`}>
                  {isHealthy ? <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> : <AlertTriangle className="w-3.5 h-3.5 mr-1" />}
                  {status}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Grid: Recent Organizations & Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Organizations */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-slate-900">Recent Organizations</h3>
            <Link to="/organizations" className="text-xs font-semibold text-indigo-600 hover:text-indigo-700">
              View All →
            </Link>
          </div>

          <div className="space-y-3">
            {recentOrganizations.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">No organizations found.</p>
            ) : (
              recentOrganizations.map((org) => (
                <div key={org._id} className="flex items-center justify-between p-3.5 rounded-xl border border-slate-100 hover:bg-slate-50 transition-colors">
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">{org.name}</h4>
                    <p className="text-xs text-indigo-600 font-mono mt-0.5">{org.domain}</p>
                  </div>
                  <div className="flex items-center space-x-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                      org.status === 'Active' ? 'bg-emerald-100 text-emerald-700' :
                      org.status === 'Trial' ? 'bg-amber-100 text-amber-700' : 'bg-rose-100 text-rose-700'
                    }`}>
                      {org.status}
                    </span>
                    <span className="text-xs font-mono text-slate-600 bg-slate-100 px-2 py-1 rounded-lg">
                      {org.currentUsers}/{org.maxUsers} Users
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Administrative Activities */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-slate-900">Recent Administrative Activities</h3>
            <Link to="/audit-logs" className="text-xs font-semibold text-indigo-600 hover:text-indigo-700">
              View All →
            </Link>
          </div>

          <div className="space-y-3">
            {recentActivities.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">No recent audit logs.</p>
            ) : (
              recentActivities.map((log) => (
                <div key={log._id} className="flex items-start space-x-3 p-3 rounded-xl border border-slate-100 bg-slate-50/40">
                  <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${
                    log.severity === 'Critical' ? 'bg-rose-600' :
                    log.severity === 'Warning' ? 'bg-amber-500' : 'bg-indigo-600'
                  }`} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold text-slate-800">{log.action}</p>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {new Date(log.createdAt).toLocaleTimeString()}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 truncate mt-0.5">{log.target} - {log.details}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
