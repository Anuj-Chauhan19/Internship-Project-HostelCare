import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../data/mockData';
import { getInitials, getAvatarColor, formatDate } from '../../utils/helpers';
import { toast } from 'react-toastify';

export default function StudentProfile() {
  const { user } = useAuth();
  const student = user?.studentId ? db.getStudent(user.studentId) : null;
  const [passwords, setPasswords] = useState({ current: '', newPass: '', confirm: '' });

  if (!student) return null;

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwords.current !== student.password) { toast.error('Current password is incorrect'); return; }
    if (passwords.newPass !== passwords.confirm) { toast.error('New passwords do not match'); return; }
    if (passwords.newPass.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    db.updateStudent(student.id, { password: passwords.newPass });
    toast.success('Password changed successfully');
    setPasswords({ current: '', newPass: '', confirm: '' });
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="animate-fade-in-up">
        <h1 className="text-2xl font-bold text-slate-900" style={{ fontFamily: 'var(--font-display)' }}>My Profile</h1>
        <p className="text-slate-500 text-sm mt-1">View your hostel information</p>
      </div>

      {/* Profile card */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden animate-fade-in-up delay-100">
        <div className="h-20" style={{ background: 'linear-gradient(135deg, #0f172a, #1e3a5f)' }} />
        <div className="px-6 pb-6">
          <div className="-mt-8 mb-4">
            <div className={`w-16 h-16 rounded-2xl border-4 border-white flex items-center justify-center text-white text-xl font-bold shadow-lg ${getAvatarColor(student.id)}`} style={{ fontFamily: 'var(--font-display)' }}>
              {getInitials(student.name)}
            </div>
          </div>
          <h2 className="text-xl font-bold text-slate-900" style={{ fontFamily: 'var(--font-display)' }}>{student.name}</h2>
          <p className="text-slate-500 text-sm">{student.email}</p>
          <div className="flex flex-wrap gap-2 mt-3">
            <span className="text-xs bg-emerald-100 text-emerald-700 px-2.5 py-1 rounded-full font-medium">● Active</span>
            <span className="text-xs bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full">{student.rollNumber}</span>
            <span className="text-xs bg-sky-100 text-sky-700 px-2.5 py-1 rounded-full">{student.hostelBlock} · {student.roomNumber}</span>
          </div>
        </div>
      </div>

      {/* Details */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 animate-fade-in-up delay-200">
        <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-4">Student Information</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            { icon: 'fa-user', label: 'Full Name', val: student.name },
            { icon: 'fa-id-badge', label: 'Roll Number', val: student.rollNumber },
            { icon: 'fa-envelope', label: 'Email', val: student.email },
            { icon: 'fa-phone', label: 'Phone', val: student.phone },
            { icon: 'fa-graduation-cap', label: 'Course', val: student.course },
            { icon: 'fa-layer-group', label: 'Year', val: `Year ${student.year}` },
            { icon: 'fa-building', label: 'Hostel Block', val: student.hostelBlock },
            { icon: 'fa-door-open', label: 'Room Number', val: student.roomNumber },
            { icon: 'fa-calendar', label: 'Joined', val: formatDate(student.joinDate) },
          ].map(item => (
            <div key={item.label} className="flex items-start gap-3 p-3 rounded-xl bg-slate-50">
              <i className={`fa-solid ${item.icon} text-slate-400 mt-0.5 w-4 text-sm`} />
              <div>
                <p className="text-xs text-slate-400">{item.label}</p>
                <p className="text-sm font-medium text-slate-800">{item.val}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Change password */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 animate-fade-in-up delay-300">
        <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-5">Change Password</h3>
        <form onSubmit={handlePasswordChange} className="space-y-4">
          {[
            { key: 'current', label: 'Current Password' },
            { key: 'newPass', label: 'New Password' },
            { key: 'confirm', label: 'Confirm New Password' },
          ].map(f => (
            <div key={f.key}>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">{f.label}</label>
              <input type="password" value={(passwords as any)[f.key]} onChange={e => setPasswords(p => ({ ...p, [f.key]: e.target.value }))}
                placeholder="••••••••"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500" />
            </div>
          ))}
          <div className="flex justify-end">
            <button type="submit" className="px-6 py-2.5 rounded-xl text-white text-sm font-semibold hover:opacity-90" style={{ background: 'linear-gradient(135deg, #0ea5e9, #6366f1)' }}>
              Change Password
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
