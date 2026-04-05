import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { authApi } from '../api';
import { User as UserIcon, Lock, Mail, ShieldCheck, CheckCircle2 } from 'lucide-react';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const { showToast } = useToast();
  
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    password: '',
    confirmPassword: ''
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password && formData.password !== formData.confirmPassword) {
      showToast('Passwords do not match', 'error');
      return;
    }

    setSaving(true);
    try {
      const payload = { name: formData.name, email: formData.email };
      if (formData.password) {
        payload.password = formData.password;
      }

      const res = await authApi.updateProfile(payload);
      if (res.data.success) {
        updateUser(res.data.user);
        showToast('Profile updated successfully', 'success');
        setFormData(prev => ({ ...prev, password: '', confirmPassword: '' }));
      }
    } catch (err) {
      console.error(err);
      showToast(err.response?.data?.message || 'Failed to update profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-100">Profile Settings</h1>
        <p className="text-slate-400 text-sm mt-1">Manage your account details</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-1 space-y-4">
          <div className="glass-card p-6 flex flex-col items-center justify-center text-center">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center mb-4 shadow-glow-cyan">
              <UserIcon className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-xl font-bold text-slate-100">{user?.name}</h2>
            <p className="text-slate-400 text-sm">{user?.email}</p>
            <div className={`mt-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border badge-${user?.role}`}>
              {user?.role === 'admin' ? <ShieldCheck className="w-3.5 h-3.5" /> : <UserIcon className="w-3.5 h-3.5" />}
              {user?.role.toUpperCase()}
            </div>
          </div>
        </div>

        <div className="md:col-span-2">
          <div className="glass-card p-6">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-slate-200 border-b border-slate-700/50 pb-2">Personal Information</h3>
                
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-1 flex items-center gap-2">
                    <UserIcon className="w-4 h-4" /> Full Name
                  </label>
                  <input
                    type="text"
                    required
                    className="input-field"
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-1 flex items-center gap-2">
                    <Mail className="w-4 h-4" /> Email Address
                  </label>
                  <input
                    type="email"
                    required
                    className="input-field"
                    value={formData.email}
                    onChange={e => setFormData({...formData, email: e.target.value})}
                  />
                </div>
              </div>

              <div className="space-y-4 pt-4">
                <h3 className="text-lg font-medium text-slate-200 border-b border-slate-700/50 pb-2">Security</h3>
                <p className="text-xs text-slate-400 mb-4">Leave password fields blank if you do not wish to change your password.</p>

                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-1 flex items-center gap-2">
                    <Lock className="w-4 h-4" /> New Password
                  </label>
                  <input
                    type="password"
                    minLength={6}
                    className="input-field"
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={e => setFormData({...formData, password: e.target.value})}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-1 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" /> Confirm New Password
                  </label>
                  <input
                    type="password"
                    minLength={6}
                    className="input-field"
                    placeholder="••••••••"
                    value={formData.confirmPassword}
                    onChange={e => setFormData({...formData, confirmPassword: e.target.value})}
                  />
                </div>
              </div>

              <div className="pt-4 flex justify-end">
                <button 
                  type="submit" 
                  className="btn-primary flex items-center gap-2"
                  disabled={saving}
                >
                  {saving ? 'Saving Changes...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
