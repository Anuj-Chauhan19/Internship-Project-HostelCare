import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';

export default function AdminSettings() {
  const { user } = useAuth();
  const [profile, setProfile] = useState({ name: user?.name || '', email: user?.email || '', phone: '+91 99999 00000', designation: 'Hostel Warden' });
  const [passwords, setPasswords] = useState({ current: '', newPass: '', confirm: '' });
  const [notifications, setNotifications] = useState({ email: true, newComplaint: true, statusUpdate: false, weekly: true });

  const saveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success('Profile updated successfully');
  };

  const savePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwords.newPass !== passwords.confirm) { toast.error('Passwords do not match'); return; }
    if (passwords.newPass.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    toast.success('Password changed successfully');
    setPasswords({ current: '', newPass: '', confirm: '' });
  };

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6">
      <div className="animate-fade-in-up">
        <h1 className="text-2xl font-bold text-slate-900" style={{ fontFamily: 'var(--font-display)' }}>Settings</h1>
        <p className="text-slate-500 text-sm mt-1">Manage your account preferences</p>
      </div>

      {/* Profile */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 animate-fade-in-up delay-100">
        <h2 className="text-base font-semibold text-slate-800 mb-5" style={{ fontFamily: 'var(--font-display)' }}>Profile Information</h2>
        <form onSubmit={saveProfile} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { label: 'Full Name', key: 'name', placeholder: 'Dr. Rajesh Kumar' },
              { label: 'Email', key: 'email', placeholder: 'admin@hostel.edu' },
              { label: 'Phone', key: 'phone', placeholder: '+91 99999 00000' },
              { label: 'Designation', key: 'designation', placeholder: 'Hostel Warden' },
            ].map(f => (
              <div key={f.key}>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">{f.label}</label>
                <input
                  type="text"
                  value={(profile as any)[f.key]}
                  onChange={e => setProfile(p => ({ ...p, [f.key]: e.target.value }))}
                  placeholder={f.placeholder}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
                />
              </div>
            ))}
          </div>
          <div className="flex justify-end">
            <button type="submit" className="px-6 py-2.5 rounded-xl text-white text-sm font-semibold hover:opacity-90" style={{ background: 'linear-gradient(135deg, #0ea5e9, #6366f1)' }}>
              Save Profile
            </button>
          </div>
        </form>
      </div>

      {/* Password */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 animate-fade-in-up delay-200">
        <h2 className="text-base font-semibold text-slate-800 mb-5" style={{ fontFamily: 'var(--font-display)' }}>Change Password</h2>
        <form onSubmit={savePassword} className="space-y-4">
          {[
            { label: 'Current Password', key: 'current' },
            { label: 'New Password', key: 'newPass' },
            { label: 'Confirm New Password', key: 'confirm' },
          ].map(f => (
            <div key={f.key}>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">{f.label}</label>
              <input
                type="password"
                value={(passwords as any)[f.key]}
                onChange={e => setPasswords(p => ({ ...p, [f.key]: e.target.value }))}
                placeholder="••••••••"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
              />
            </div>
          ))}
          <div className="flex justify-end">
            <button type="submit" className="px-6 py-2.5 rounded-xl text-white text-sm font-semibold hover:opacity-90" style={{ background: 'linear-gradient(135deg, #0ea5e9, #6366f1)' }}>
              Change Password
            </button>
          </div>
        </form>
      </div>

      {/* Notifications */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 animate-fade-in-up delay-300">
        <h2 className="text-base font-semibold text-slate-800 mb-5" style={{ fontFamily: 'var(--font-display)' }}>Notification Preferences</h2>
        <div className="space-y-4">
          {[
            { key: 'email', label: 'Email Notifications', desc: 'Receive notifications via email' },
            { key: 'newComplaint', label: 'New Complaint Alerts', desc: 'Alert when a new complaint is filed' },
            { key: 'statusUpdate', label: 'Status Update Emails', desc: 'Email when complaint status changes' },
            { key: 'weekly', label: 'Weekly Summary Report', desc: 'Weekly digest of all complaints' },
          ].map(n => (
            <div key={n.key} className="flex items-center justify-between py-2">
              <div>
                <p className="text-sm font-medium text-slate-800">{n.label}</p>
                <p className="text-xs text-slate-500 mt-0.5">{n.desc}</p>
              </div>
              <button
                onClick={() => setNotifications(p => ({ ...p, [n.key]: !p[n.key as keyof typeof p] }))}
                className={`relative w-11 h-6 rounded-full transition-colors ${(notifications as any)[n.key] ? 'bg-sky-500' : 'bg-slate-200'}`}
              >
                <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${(notifications as any)[n.key] ? 'translate-x-5' : ''}`} />
              </button>
            </div>
          ))}
        </div>
        <div className="flex justify-end mt-4">
          <button onClick={() => toast.success('Notification preferences saved')} className="px-6 py-2.5 rounded-xl text-white text-sm font-semibold hover:opacity-90" style={{ background: 'linear-gradient(135deg, #0ea5e9, #6366f1)' }}>
            Save Preferences
          </button>
        </div>
      </div>

      {/* System Info */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 animate-fade-in-up delay-300">
        <h2 className="text-base font-semibold text-slate-800 mb-4" style={{ fontFamily: 'var(--font-display)' }}>System Information</h2>
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: 'System Version', value: 'v1.0.0' },
            { label: 'Role', value: 'Administrator' },
            { label: 'Hostel Name', value: 'Sunrise Hostel' },
            { label: 'Total Capacity', value: '500 Students' },
          ].map(item => (
            <div key={item.label} className="p-3 rounded-xl bg-slate-50">
              <p className="text-xs text-slate-400">{item.label}</p>
              <p className="text-sm font-semibold text-slate-800 mt-0.5">{item.value}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
