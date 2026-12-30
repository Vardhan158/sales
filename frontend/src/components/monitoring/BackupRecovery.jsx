import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import { Database, Download, ShieldCheck, RefreshCw, Plus, AlertTriangle, CheckCircle2, Lock, X } from 'lucide-react';

export default function BackupRecovery() {
  const [backups, setBackups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBackup, setSelectedBackup] = useState(null);

  const [restoreData, setRestoreData] = useState({
    authorizationCode: '',
    mfaOtp: '',
    impactReviewAcknowledged: false,
  });
  const [restoreResult, setRestoreResult] = useState(null);

  const fetchBackups = async () => {
    try {
      const res = await API.get('/system/backups');
      setBackups(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBackups();
  }, []);

  const handleCreateBackup = async () => {
    try {
      await API.post('/system/backups');
      fetchBackups();
    } catch (err) {
      alert('Failed to create backup snapshot');
    }
  };

  const handleVerify = async (id) => {
    try {
      const res = await API.post(`/system/backups/${id}/verify`);
      alert(res.data.message);
      fetchBackups();
    } catch (err) {
      alert('Checksum verification failed');
    }
  };

  const handleRestore = async (e) => {
    e.preventDefault();
    setRestoreResult(null);
    try {
      const res = await API.post(`/system/backups/${selectedBackup._id}/restore`, restoreData);
      setRestoreResult(res.data);
      fetchBackups();
    } catch (err) {
      alert(err.response?.data?.message || 'Restoration rehearsal failed');
    }
  };

  return (
    <div className="space-y-6 max-w-7xl">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Backup & Disaster Recovery</h2>
          <p className="text-sm text-slate-500">Encrypted snapshots, SHA-256 checksum verification, and isolated test database restoration rehearsals.</p>
        </div>
        <button
          onClick={handleCreateBackup}
          className="inline-flex items-center space-x-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl text-sm shadow-lg shadow-indigo-600/30 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Create Manual Snapshot</span>
        </button>
      </div>

      {/* Backups Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/70 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
              <th className="py-4 px-6">Filename</th>
              <th className="py-4 px-6">Type & Size</th>
              <th className="py-4 px-6">Storage Location</th>
              <th className="py-4 px-6">SHA-256 Checksum</th>
              <th className="py-4 px-6">Status</th>
              <th className="py-4 px-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {backups.length === 0 ? (
              <tr><td colSpan="6" className="py-8 text-center text-slate-400">No backup records found.</td></tr>
            ) : (
              backups.map((b) => (
                <tr key={b._id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-4 px-6 font-mono text-xs font-bold text-slate-900">{b.filename}</td>
                  <td className="py-4 px-6">
                    <div className="font-semibold text-slate-800 text-xs">{b.type}</div>
                    <div className="text-xs text-slate-400">{b.size}</div>
                  </td>
                  <td className="py-4 px-6 text-xs text-slate-600 font-mono">{b.storageLocation}</td>
                  <td className="py-4 px-6 font-mono text-[11px] text-indigo-600 truncate max-w-xs">{b.sha256Checksum}</td>
                  <td className="py-4 px-6">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                      b.status === 'Verified' || b.status === 'Completed' ? 'bg-emerald-100 text-emerald-700' :
                      b.status === 'Restored' ? 'bg-indigo-100 text-indigo-700' : 'bg-rose-100 text-rose-700'
                    }`}>
                      {b.status}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-right space-x-2">
                    <button
                      onClick={() => handleVerify(b._id)}
                      className="p-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl"
                      title="Verify Checksum"
                    >
                      <ShieldCheck className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => { setSelectedBackup(b); setRestoreResult(null); }}
                      className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold text-xs rounded-xl"
                    >
                      Restore Rehearsal
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Restore Rehearsal Modal */}
      {selectedBackup && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200">
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Lock className="w-5 h-5 text-amber-400" />
                <h3 className="font-bold text-lg">Disaster Recovery Restore Rehearsal</h3>
              </div>
              <button onClick={() => setSelectedBackup(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleRestore} className="p-6 space-y-4">
              {restoreResult && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-xl text-xs space-y-2">
                  <p className="font-bold">{restoreResult.message}</p>
                  <p className="font-mono">Collections Verified: {JSON.stringify(restoreResult.verificationMetrics)}</p>
                </div>
              )}

              <p className="text-xs text-slate-600">
                You are about to rehearse restoration for <strong>{selectedBackup.filename}</strong> into an **isolated test database**. Production data will remain fully protected and untouched.
              </p>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Super Admin Authorization Code *</label>
                <input
                  type="password"
                  required
                  placeholder="Enter secure platform auth code..."
                  value={restoreData.authorizationCode}
                  onChange={(e) => setRestoreData({ ...restoreData, authorizationCode: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">MFA Re-verification OTP *</label>
                <input
                  type="text"
                  required
                  placeholder="6-digit OTP code"
                  value={restoreData.mfaOtp}
                  onChange={(e) => setRestoreData({ ...restoreData, mfaOtp: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono"
                />
              </div>

              <div className="pt-2">
                <label className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    required
                    checked={restoreData.impactReviewAcknowledged}
                    onChange={(e) => setRestoreData({ ...restoreData, impactReviewAcknowledged: e.target.checked })}
                    className="w-4 h-4 text-indigo-600 rounded"
                  />
                  <span className="text-xs font-bold text-slate-800">I acknowledge the impact review and verify isolated test database execution.</span>
                </label>
              </div>

              <div className="pt-4 flex justify-end space-x-3 border-t">
                <button type="button" onClick={() => setSelectedBackup(null)} className="px-4 py-2 text-sm text-slate-600">Close</button>
                <button type="submit" className="px-5 py-2 bg-indigo-600 text-white font-semibold text-sm rounded-xl shadow">Execute Isolated Restoration Rehearsal</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
