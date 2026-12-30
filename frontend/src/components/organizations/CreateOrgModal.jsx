import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import { X, Building2 } from 'lucide-react';

export default function CreateOrgModal({ onClose, onSuccess }) {
  const [industries, setIndustries] = useState([]);
  const [currencies, setCurrencies] = useState([]);

  const [formData, setFormData] = useState({
    name: '',
    domain: '',
    orgType: 'SME',
    industry: '',
    subscriptionTier: 'Professional',
    adminName: '',
    adminEmail: '',
    contactNumber: '',
    address: '',
    country: '',
    state: '',
    city: '',
    timeZone: 'UTC',
    defaultCurrency: '',
    logoUrl: '',
    maxUsers: 50,
    billingCycle: 'Monthly',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    API.get('/master-config?category=industry').then(res => {
      setIndustries(res.data);
      if (res.data.length > 0) setFormData(prev => ({ ...prev, industry: res.data[0].name }));
    }).catch(console.error);

    API.get('/master-config?category=currency').then(res => {
      setCurrencies(res.data);
      if (res.data.length > 0) setFormData(prev => ({ ...prev, defaultCurrency: res.data[0].name }));
    }).catch(console.error);
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await API.post('/organizations', formData);
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to provision organization');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden border border-slate-200 my-8">
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Building2 className="w-5 h-5 text-indigo-400" />
            <h3 className="font-bold text-lg">Provision New Organization (Draft / Pending)</h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {error && (
            <div className="bg-rose-50 text-rose-700 p-3 rounded-xl text-sm border border-rose-200 font-semibold">
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Organization Name *</label>
              <input
                type="text"
                name="name"
                required
                placeholder="e.g. Global Tech Solutions"
                value={formData.name}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Official Domain *</label>
              <input
                type="text"
                name="domain"
                required
                placeholder="e.g. globaltech.com"
                value={formData.domain}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Org Type</label>
              <select name="orgType" value={formData.orgType} onChange={handleChange} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm">
                <option value="Enterprise">Enterprise</option>
                <option value="SME">SME</option>
                <option value="Startup">Startup</option>
                <option value="Government">Government</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Industry (Master)</label>
              <select name="industry" value={formData.industry} onChange={handleChange} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm">
                {industries.map(i => <option key={i._id} value={i.name}>{i.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Currency (Master)</label>
              <select name="defaultCurrency" value={formData.defaultCurrency} onChange={handleChange} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm">
                {currencies.map(c => <option key={c._id} value={c.name}>{c.name}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Primary Admin Name *</label>
              <input
                type="text"
                name="adminName"
                required
                placeholder="e.g. Alex Morgan"
                value={formData.adminName}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Primary Admin Email *</label>
              <input
                type="email"
                name="adminEmail"
                required
                placeholder="e.g. admin@globaltech.com"
                value={formData.adminEmail}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Country</label>
              <input type="text" name="country" placeholder="e.g. Canada" value={formData.country} onChange={handleChange} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">State / Province</label>
              <input type="text" name="state" placeholder="e.g. Ontario" value={formData.state} onChange={handleChange} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">City</label>
              <input type="text" name="city" placeholder="e.g. Toronto" value={formData.city} onChange={handleChange} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Time Zone</label>
              <input type="text" name="timeZone" placeholder="e.g. UTC-5 (Eastern)" value={formData.timeZone} onChange={handleChange} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Max Users Limit</label>
              <input type="number" name="maxUsers" value={formData.maxUsers} onChange={handleChange} className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Logo URL (Optional)</label>
              <input type="text" name="logoUrl" placeholder="https://..." value={formData.logoUrl} onChange={handleChange} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm" />
            </div>
          </div>

          <div className="pt-4 flex items-center justify-end space-x-3 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm rounded-xl shadow"
            >
              {loading ? 'Provisioning...' : 'Provision Organization'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
