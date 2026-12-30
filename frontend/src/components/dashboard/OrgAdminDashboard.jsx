import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Building2, Users, CheckCircle2, Shield, Layers, Activity, DollarSign, Target, FileText, CheckSquare, AlertTriangle, TrendingUp, PieChart, Clock } from 'lucide-react';

const formatCurrency = (amount, currencyStr) => {
  let symbol = '₹';
  let code = 'INR';
  if (currencyStr) {
    if (currencyStr.includes('USD') || currencyStr.includes('Dollar')) {
      symbol = '$';
      code = 'USD';
    } else if (currencyStr.includes('EUR') || currencyStr.includes('Euro')) {
      symbol = '€';
      code = 'EUR';
    } else if (currencyStr.includes('GBP') || currencyStr.includes('Pound')) {
      symbol = '£';
      code = 'GBP';
    }
  }
  return `${symbol}${Number(amount || 0).toLocaleString()} ${code}`;
};

export default function OrgAdminDashboard() {
  const { admin } = useAuth();
  const org = admin?.organization || admin?.organizationId || {};
  const modules = org.modulesEnabled || {};

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchOrgStats = async () => {
      try {
        const { data } = await API.get('/org-dashboard/stats');
        setStats(data);
      } catch (err) {
        console.error('Failed to load org dashboard stats:', err);
        setError('Failed to load workspace telemetry.');
      } finally {
        setLoading(false);
      }
    };
    fetchOrgStats();
  }, []);

  const enabledModulesCount = Object.values(modules).filter(Boolean).length;
  const totalModulesCount = Object.keys(modules).length;

  if (loading) {
    return <div className="flex items-center justify-center h-64 text-slate-400 font-medium">Loading organization workspace telemetry...</div>;
  }

  if (error) {
    return (
      <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 p-6 rounded-2xl flex items-center space-x-3 text-sm font-semibold">
        <AlertTriangle className="w-5 h-5 flex-shrink-0" />
        <span>{error}</span>
      </div>
    );
  }

  const metrics = stats?.metrics || {};
  const recentActivities = stats?.recentActivities || [];
  const currencyCode = org.defaultCurrency || 'Indian Rupee (INR)';

  // Rates with N/A fallback when no underlying records exist
  const conversionRate = metrics.leads > 0 ? `${Math.round((metrics.qualifiedLeads / metrics.leads) * 100)}%` : 'N/A';
  const collectionRate = metrics.invoices > 0 ? `${Math.round(((metrics.paymentsReceived / (metrics.paymentsReceived + metrics.outstandingBalances)) || 0) * 100)}%` : 'N/A';

  const conversionNumeric = metrics.leads > 0 ? Math.round((metrics.qualifiedLeads / metrics.leads) * 100) : 0;
  const collectionNumeric = metrics.invoices > 0 ? Math.round(((metrics.paymentsReceived / (metrics.paymentsReceived + metrics.outstandingBalances)) || 0) * 100) : 0;

  return (
    <div className="space-y-6 max-w-7xl">
      <div>
        <h2 className="text-2xl font-bold text-white">Organization Admin Dashboard</h2>
        <p className="text-sm text-slate-400">Live organization-scoped telemetry, dynamic charts, and financial overview ({currencyCode}).</p>
      </div>

      {/* Top Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-sm space-y-1">
          <p className="text-[11px] font-bold text-slate-400 uppercase">Active Users</p>
          <h3 className="text-2xl font-extrabold text-white">{metrics.activeUsers} / {metrics.employees}</h3>
          <span className="text-[10px] text-indigo-400 block">Total Employees</span>
        </div>

        <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-sm space-y-1">
          <p className="text-[11px] font-bold text-slate-400 uppercase">Total Leads</p>
          <h3 className="text-2xl font-extrabold text-emerald-400">{metrics.leads}</h3>
          <span className="text-[10px] text-slate-400 block">{metrics.qualifiedLeads} Qualified (Rate: {conversionRate})</span>
        </div>

        <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-sm space-y-1">
          <p className="text-[11px] font-bold text-slate-400 uppercase">Pipeline Value</p>
          <h3 className="text-2xl font-extrabold text-white">{formatCurrency(metrics.pipelineValue, currencyCode)}</h3>
          <span className="text-[10px] text-indigo-400 block">{metrics.deals} Active Deals</span>
        </div>

        <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-sm space-y-1">
          <p className="text-[11px] font-bold text-slate-400 uppercase">Outstanding Balance</p>
          <h3 className="text-2xl font-extrabold text-rose-400">{formatCurrency(metrics.outstandingBalances, currencyCode)}</h3>
          <span className="text-[10px] text-emerald-400 block">{formatCurrency(metrics.paymentsReceived, currencyCode)} Collected</span>
        </div>
      </div>

      {/* Secondary Operational Metrics (Campaigns, Tasks, Quotations, Invoices) */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-sm space-y-1">
          <p className="text-[11px] font-bold text-slate-400 uppercase">Campaigns</p>
          <h3 className="text-xl font-extrabold text-white">{metrics.campaigns}</h3>
        </div>
        <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-sm space-y-1">
          <p className="text-[11px] font-bold text-slate-400 uppercase">Pending Tasks</p>
          <h3 className="text-xl font-extrabold text-amber-400">{metrics.pendingTasks}</h3>
        </div>
        <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-sm space-y-1">
          <p className="text-[11px] font-bold text-slate-400 uppercase">Quotations</p>
          <h3 className="text-xl font-extrabold text-white">{metrics.quotations}</h3>
        </div>
        <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-sm space-y-1">
          <p className="text-[11px] font-bold text-slate-400 uppercase">Invoices</p>
          <h3 className="text-xl font-extrabold text-white">{metrics.invoices}</h3>
        </div>
      </div>

      {/* Dynamic Charts & Performance Bars */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="font-bold text-white text-sm flex items-center space-x-2">
              <TrendingUp className="w-4 h-4 text-indigo-400" />
              <span>Sales & Pipeline Performance</span>
            </h3>
            <span className="text-xs text-indigo-400 font-mono">{formatCurrency(metrics.pipelineValue, currencyCode)}</span>
          </div>
          <div className="space-y-3 text-xs">
            <div>
              <div className="flex justify-between text-slate-400 mb-1">
                <span>Lead Conversion Rate</span>
                <span className="text-white font-bold">{conversionRate}</span>
              </div>
              <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden">
                <div className="bg-indigo-600 h-full rounded-full transition-all" style={{ width: `${Math.min(conversionNumeric, 100)}%` }} />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-slate-400 mb-1">
                <span>Invoice Collection Rate</span>
                <span className="text-white font-bold">{collectionRate}</span>
              </div>
              <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden">
                <div className="bg-emerald-600 h-full rounded-full transition-all" style={{ width: `${Math.min(collectionNumeric, 100)}%` }} />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="font-bold text-white text-sm flex items-center space-x-2">
              <Activity className="w-4 h-4 text-emerald-400" />
              <span>Recent Tenant Activities</span>
            </h3>
            <span className="text-xs text-slate-400 font-mono">Audited</span>
          </div>
          <div className="space-y-2 max-h-48 overflow-y-auto pr-2">
            {recentActivities.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-6">No recent organization activities recorded.</p>
            ) : (
              recentActivities.map((act, i) => (
                <div key={i} className="p-2.5 bg-slate-950/60 rounded-xl border border-slate-800 text-xs flex items-center justify-between">
                  <div>
                    <span className="font-bold text-slate-200">{act.action}</span>
                    <p className="text-[11px] text-slate-400">{act.details}</p>
                  </div>
                  <span className="text-[10px] text-slate-500 font-mono">{new Date(act.createdAt).toLocaleTimeString()}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
