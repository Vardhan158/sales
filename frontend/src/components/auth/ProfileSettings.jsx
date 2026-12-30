import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Shield, Key, Lock, Monitor, Trash2, CheckCircle2 } from 'lucide-react';

export default function ProfileSettings() {
  const { admin } = useAuth();
  const [profile, setProfile] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [passData, setPassData] = useState({ currentPassword: '', newPassword: '' });
  const [msg, setMsg] = useState('');

  const fetchData = async () => {
    try {
      const [profRes, sessRes] = await Promise.all([
        API.get('/auth/profile'),
        API.get('/auth/sessions')
      ]);
      setProfile(profRes.data);
      setSessions(sessRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    try {
      await API.put('/auth/change-password', passData);
      setMsg('Password changed successfully');
      setPassData({ currentPassword: '', newPassword: '' });
      setTimeout(() => setMsg(''), 3000);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to change password');
    }
  };

  const handleRevoke = async (sessionId) => {
    try {
      await API.delete(`/auth/sessions/${sessionId}`);
      fetchData();
    } catch (err) {
      alert('Failed to revoke session');
    }
  };

  const handleRevokeAll = async () => {
    if (window.confirm('Revoke all active sessions? You will need to log in again.')) {
      try {
        await API.delete('/auth/sessions');
        window.location.reload();
      } catch (err) {
        alert('Failed to revoke all sessions');
      }
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Super Admin Profile & Security</h2>
        <p className="text-sm text-slate-500">Manage credentials, MFA status, and active authentication sessions.</p>
      </div>

      {msg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-xl flex items-center space-x-3 text-sm font-semibold">
          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          <span>{msg}</span>
        </div>
      )}

      {/* Profile Card */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <h3 className="font-bold text-slate-900 text-base flex items-center">
          <Shield className="w-5 h-5 mr-2 text-indigo-600" /> Administrator Account
        </h3>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase">Name</span>
            <p className="font-bold text-slate-800 mt-0.5">{profile?.name}</p>
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase">Email</span>
            <p className="font-mono text-xs text-indigo-600 font-semibold mt-1">{profile?.email}</p>
          </div>
        </div>
      </div>

      {/* Change Password */}
      <form onSubmit={handlePasswordChange} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <h3 className="font-bold text-slate-900 text-base flex items-center">
          <Key className="w-5 h-5 mr-2 text-indigo-600" /> Change Password
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Current Password</label>
            <input
              type="password"
              required
              value={passData.currentPassword}
              onChange={(e) => setPassData({ ...passData, currentPassword: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">New Password</label>
            <input
              type="password"
              required
              value={passData.newPassword}
              onChange={(e) => setPassData({ ...passData, newPassword: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
            />
          </div>
        </div>
        <div className="flex justify-end pt-2">
          <button type="submit" className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm rounded-xl shadow">
            Update Password
          </button>
        </div>
      </form>

      {/* Active Sessions */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-slate-900 text-base flex items-center">
            <Monitor className="w-5 h-5 mr-2 text-indigo-600" /> Active Sessions ({sessions.length})
          </h3>
          <button
            onClick={handleRevokeAll}
            className="px-3 py-1.5 bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-semibold rounded-xl"
          >
            Revoke All Sessions
          </button>
        </div>

        <div className="space-y-3">
          {sessions.map((sess) => (
            <div key={sess._id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200 text-sm">
              <div>
                <p className="font-semibold text-slate-800">IP: <span className="font-mono">{sess.ipAddress}</span></p>
                <p className="text-xs text-slate-400">Authenticated: {new Date(sess.createdAt).toLocaleString()}</p>
              </div>
              <button
                onClick={() => handleRevoke(sess._id)}
                className="p-2 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl"
                title="Revoke Session"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
