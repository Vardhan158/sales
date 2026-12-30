import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import { Database, Download, Plus, CheckCircle2, Shield, RefreshCw, AlertTriangle, X } from 'lucide-react';

export default function BackupRecovery() {
  const [backups, setBackups] = useState([]);
  const [loading, setLoading] = useState(false);
  const [restoreModalBackup, setRestoreModalBackup] = useState(null);
  const [authCode, setAuthCode] = useState('');
  const [impactAcknowledged, setImpactAcknowledged] = useState(false);
  const [msg, setMsg] = useState('');

  const fetchBackups = async () => {
    try {
      const res = await API.get('/system/backups');
      setBackups(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchBackups();
  }, []);

  const handleTriggerBackup = async () => {
    setLoading(true);
    try {
      await API.post('/system/backups');
      fetchBackups();
    } catch (err) {
      alert('Failed to trigger backup');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (id) => {
    try {
      const res = await API.post(`/system/backups/${id}/verify`);
      alert(res.data.message);
      fetchBackups();
    } catch (err) {
      alert('Verification failed');
    }
  };

  const handleRestoreSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await API.post(`/system/backups/${restoreModalBackup._id}/restore`, {
        authorizationCode: authCode,
        impactReviewAcknowledged: impactAcknowledged,
      });
      alert(res.data.message);
      setRestoreModalBackup(null);
      setAuthCode('');
      setImpactAcknowledged(false);
    } catch (err) {
      alert(err.response?.data?.message || 'Restoration failed');
    }
  };

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Backup & Disaster Recovery</h2>
          <p className="text-sm text-slate-500">Protect business data, verify encrypted backups, and execute controlled recovery rehearsals.</p>
        </div>
        <button
          onClick={handleTriggerBackup}
          disabled={loading}
          className="inline-flex items-center space-x-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl text-sm shadow-lg shadow-indigo-600/30 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>{loading ? 'Creating Snapshot...' : 'Trigger Manual Backup'}</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/70 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
              <th className="py-4 px-6">Backup File & Checksum</th>
              <th className="py-4 px-6">Type & Encryption</th>
              <th className="py-4 px-6">Size</th>
              <th className="py-4 px-6">Status</th>
              <th className="py-4 px-6">Timestamp</th>
              <th className="py-4 px-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {backups.map((b) => (
              <tr key={b._id} className="hover:bg-slate-50/50 transition-colors">
                <td className="py-4 px-6">
                  <div className="font-mono text-xs font-bold text-indigo-600">{b.filename}</div>
                  <div className="text-[10px] text-slate-400 font-mono">Checksum: {b.checksum?.substring(0, 18)}...</div>
                </td>
                <td className="py-4 px-6">
                  <div className="font-semibold text-slate-800 text-xs">{b.type}</div>
                  <span className="text-[10px] text-emerald-600 font-medium flex items-center mt-0.5">
                    <Shield className="w-3 h-3 mr-1" /> {b.encryption}
                  </span>
                </td>
                <td className="py-4 px-6 font-mono text-xs text-slate-600">{b.size}</td>
                <td className="py-4 px-6">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                    b.status === 'Verified' || b.status === 'Completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                  }`}>
                    {b.status}
                  </span>
                </td>
                <td className="py-4 px-6 font-mono text-xs text-slate-500">{new Date(b.createdAt).toLocaleString()}</td>
                <td className="py-4 px-6 text-right space-x-2">
                  <button
                    onClick={() => handleVerify(b._id)}
                    className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold text-xs rounded-xl"
                    title="Verify Integrity"
                  >
                    Verify
                  </button>
                  <button
                    onClick={() => setRestoreModalBackup(b)}
                    className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 font-semibold text-xs rounded-xl"
                    title="Restore Rehearsal"
                  >
                    Restore Rehearsal
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Restore Rehearsal Modal */}
      {restoreModalBackup && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200">
            <div className="px-6 py-4 bg-rose-900 text-white flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <AlertTriangle className="w-5 h-5 text-amber-400" />
                <h3 className="font-bold text-lg">Controlled Recovery / Restore Rehearsal</h3>
              </div>
              <button onClick={() => setRestoreModalBackup(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleRestoreSubmit} className="p-6 space-y-4">
              <div className="bg-amber-50 border border-amber-200 text-amber-900 p-3 rounded-xl text-xs space-y-1">
                <strong>Warning:</strong> Production disaster recovery restoration requires explicit authorization code, impact review acknowledgment, and a verified recovery plan.
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Target Backup File</label>
                <input type="text" disabled value={restoreModalBackup.filename} className="w-full px-3.5 py-2.5 bg-slate-100 text-slate-600 rounded-xl text-xs font-mono" />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Master Authorization Code *</label>
                <input
                  type="password"
                  required
                  placeholder="Enter secure master auth code"
                  value={authCode}
                  onChange={(e) => setAuthCode(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                />
              </div>

              <div className="flex items-center space-x-3 pt-2">
                <input
                  type="checkbox"
                  required
                  id="impactAck"
                  checked={impactAcknowledged}
                  onChange={(e) => setImpactAcknowledged(e.target.checked)}
                  className="w-4 h-4 text-rose-600 rounded"
                />
                <label htmlFor="impactAck" className="text-xs font-bold text-slate-800">
                  I acknowledge the impact review and verify recovery plan validity.
                </label>
              </div>

              <div className="pt-4 flex justify-end space-x-3 border-t">
                <button type="button" onClick={() => setRestoreModalBackup(null)} className="px-4 py-2 text-sm text-slate-600">Cancel</button>
                <button type="submit" className="px-5 py-2 bg-rose-600 hover:bg-rose-500 text-white font-semibold text-sm rounded-xl shadow">Execute Restore Rehearsal</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
