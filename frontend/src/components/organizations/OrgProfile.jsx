import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import { Building2, Save, CheckCircle2, Shield, Globe, MapPin, Phone, Mail, DollarSign, Clock, Layers } from 'lucide-react';

export default function OrgProfile() {
  const [profile, setProfile] = useState(null);
  const [industries, setIndustries] = useState([]);
  const [currencies, setCurrencies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const fetchProfileAndMaster = async () => {
    try {
      const [profRes, indRes, currRes] = await Promise.all([
        API.get('/organizations/my-profile'),
        API.get('/master-config?category=industry'),
        API.get('/master-config?category=currency')
      ]);
      setProfile(profRes.data);
      setIndustries(indRes.data || []);
      setCurrencies(currRes.data || []);
    } catch (err) {
      console.error('Failed to load organization profile:', err);
      setError('Failed to load organization profile.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfileAndMaster();
  }, []);

  const handleChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(false);
    try {
      await API.put('/organizations/my-profile', profile);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
      fetchProfileAndMaster();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update organization profile');
    }
  };

  if (loading || !profile) {
    return <div className="p-8 text-center text-slate-500 font-medium">Loading organization profile...</div>;
  }

  const modules = profile.modulesEnabled || {};

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Organization Profile</h2>
          <p className="text-sm text-slate-400">Manage tenant organization identity, official contacts, and regional settings.</p>
        </div>
        <button
          onClick={handleSubmit}
          className="inline-flex items-center space-x-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl text-sm shadow-lg shadow-indigo-600/30 transition-all"
        >
          <Save className="w-4 h-4" />
          <span>Save Changes</span>
        </button>
      </div>

      {success && (
        <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 p-4 rounded-xl flex items-center space-x-3 text-sm font-semibold">
          <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0" />
          <span>Organization profile updated successfully and persisted in MongoDB.</span>
        </div>
      )}

      {error && (
        <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 p-4 rounded-xl text-sm font-semibold">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Read-Only System Metadata Card */}
        <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-sm space-y-4">
          <h3 className="font-bold text-white text-base border-b border-slate-800 pb-3 flex items-center space-x-2">
            <Shield className="w-5 h-5 text-indigo-400" />
            <span>Workspace System Metadata (Read-Only)</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
            <div className="p-3.5 bg-slate-950/60 rounded-xl border border-slate-800">
              <span className="text-slate-400 uppercase font-bold block">Organization Code</span>
              <span className="font-mono text-indigo-400 font-bold text-sm mt-1 block">{profile.code}</span>
            </div>
            <div className="p-3.5 bg-slate-950/60 rounded-xl border border-slate-800">
              <span className="text-slate-400 uppercase font-bold block">Workspace Status</span>
              <span className="text-emerald-400 font-bold text-sm mt-1 block">{profile.status}</span>
            </div>
            <div className="p-3.5 bg-slate-950/60 rounded-xl border border-slate-800">
              <span className="text-slate-400 uppercase font-bold block">User Seats</span>
              <span className="font-mono text-white font-bold text-sm mt-1 block">{profile.currentUsers} / {profile.maxUsers}</span>
            </div>
            <div className="p-3.5 bg-slate-950/60 rounded-xl border border-slate-800">
              <span className="text-slate-400 uppercase font-bold block">Assigned Modules</span>
              <span className="font-mono text-indigo-400 font-bold text-sm mt-1 block">{Object.values(modules).filter(Boolean).length} Active</span>
            </div>
          </div>
        </div>

        {/* Editable Organization Details */}
        <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-sm space-y-4">
          <h3 className="font-bold text-white text-base border-b border-slate-800 pb-3">Organization Identity & Contacts</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Organization Name *</label>
              <input
                type="text"
                name="name"
                required
                value={profile.name || ''}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Official Domain *</label>
              <input
                type="text"
                name="domain"
                required
                value={profile.domain || ''}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Business Type</label>
              <select name="orgType" value={profile.orgType || 'SME'} onChange={handleChange} className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm">
                <option value="Enterprise">Enterprise</option>
                <option value="SME">SME</option>
                <option value="Startup">Startup</option>
                <option value="Government">Government</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Industry (Master)</label>
              <select name="industry" value={profile.industry || ''} onChange={handleChange} className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm">
                {industries.map(i => <option key={i._id} value={i.name}>{i.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Currency (Master)</label>
              <select name="defaultCurrency" value={profile.defaultCurrency || ''} onChange={handleChange} className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm">
                {currencies.map(c => <option key={c._id} value={c.name}>{c.name}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Official Contact Email *</label>
              <input
                type="email"
                name="adminEmail"
                required
                value={profile.adminEmail || ''}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Phone Number</label>
              <input
                type="text"
                name="contactNumber"
                value={profile.contactNumber || ''}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Country</label>
              <input type="text" name="country" value={profile.country || ''} onChange={handleChange} className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">State / Province</label>
              <input type="text" name="state" value={profile.state || ''} onChange={handleChange} className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">City</label>
              <input type="text" name="city" value={profile.city || ''} onChange={handleChange} className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Timezone</label>
              <input type="text" name="timeZone" value={profile.timeZone || ''} onChange={handleChange} className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Logo URL (Optional)</label>
              <input type="text" name="logoUrl" placeholder="https://..." value={profile.logoUrl || ''} onChange={handleChange} className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm font-mono" />
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
