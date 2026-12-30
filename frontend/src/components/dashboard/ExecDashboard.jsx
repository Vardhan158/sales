import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { CheckCircle2 } from 'lucide-react';

export default function ExecDashboard() {
  const { admin } = useAuth();
  const org = admin?.organization || {};

  return (
    <div className="space-y-6 max-w-6xl">
      <div>
        <h2 className="text-2xl font-bold text-white">CRM Executive Dashboard</h2>
        <p className="text-sm text-slate-400">Sales, marketing, and finance operational workspace.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-sm space-y-2">
          <p className="text-xs font-bold text-slate-400 uppercase">Executive Name</p>
          <h3 className="text-xl font-extrabold text-white">{admin?.name}</h3>
          <span className="text-xs font-mono text-emerald-400 block">{admin?.designation || 'CRM Executive'}</span>
        </div>

        <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-sm space-y-2">
          <p className="text-xs font-bold text-slate-400 uppercase">Organization</p>
          <h3 className="text-xl font-extrabold text-white">{org.name || 'N/A'}</h3>
          <span className="text-xs text-slate-400 block">Domain: {org.domain}</span>
        </div>

        <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-sm space-y-2">
          <p className="text-xs font-bold text-slate-400 uppercase">Access Status</p>
          <h3 className="text-xl font-extrabold text-emerald-400 flex items-center space-x-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-500" />
            <span>Active & Authorized</span>
          </h3>
          <span className="text-xs text-slate-400 block">Role: CRM Executive</span>
        </div>
      </div>
    </div>
  );
}
