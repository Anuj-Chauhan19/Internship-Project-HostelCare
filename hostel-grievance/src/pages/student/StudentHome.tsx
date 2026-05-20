import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../data/mockData';
import { statusConfig, categoryConfig, formatDate } from '../../utils/helpers';

export default function StudentHome() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const student = user?.studentId ? db.getStudent(user.studentId) : null;
  const complaints = user?.studentId ? db.getComplaintsByStudent(user.studentId) : [];

  const stats = useMemo(() => ({
    total: complaints.length,
    pending: complaints.filter(c => c.status === 'pending').length,
    inProgress: complaints.filter(c => c.status === 'in_progress').length,
    resolved: complaints.filter(c => c.status === 'completed').length,
  }), [complaints]);

  const recent = complaints.slice().sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 3);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Hero greeting */}
      <div className="rounded-3xl overflow-hidden animate-fade-in-up" style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 60%, #0c4a6e 100%)' }}>
        <div className="relative px-8 py-10">
          {/* BG decoration */}
          <div className="absolute top-0 right-0 w-64 h-64 rounded-full opacity-10" style={{ background: 'radial-gradient(circle, #38bdf8, transparent)', transform: 'translate(30%, -30%)' }} />
          <div className="relative z-10">
            <p className="text-sky-300 text-sm font-medium mb-1">{greeting} 👋</p>
            <h1 className="text-3xl font-bold text-white mb-2" style={{ fontFamily: 'var(--font-display)' }}>{user?.name}</h1>
            {student && (
              <div className="flex flex-wrap gap-4 mt-4">
                {[
                  { icon: 'fa-door-open', val: student.roomNumber },
                  { icon: 'fa-building', val: student.hostelBlock },
                  { icon: 'fa-graduation-cap', val: student.course },
                ].map(item => (
                  <div key={item.icon} className="flex items-center gap-2 text-sky-200 text-sm">
                    <i className={`fa-solid ${item.icon} text-sky-400`} />
                    {item.val}
                  </div>
                ))}
              </div>
            )}
            <button
              onClick={() => navigate('/student/file-complaint')}
              className="mt-6 flex items-center gap-2 px-5 py-2.5 bg-sky-500 hover:bg-sky-400 text-white rounded-xl text-sm font-semibold transition-all shadow-lg"
            >
              <i className="fa-solid fa-plus" />
              File New Complaint
            </button>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Filed', value: stats.total, icon: 'fa-flag', color: 'text-blue-600', bg: 'bg-blue-100' },
          { label: 'Pending', value: stats.pending, icon: 'fa-clock', color: 'text-amber-600', bg: 'bg-amber-100' },
          { label: 'In Progress', value: stats.inProgress, icon: 'fa-spinner', color: 'text-sky-600', bg: 'bg-sky-100' },
          { label: 'Resolved', value: stats.resolved, icon: 'fa-circle-check', color: 'text-emerald-600', bg: 'bg-emerald-100' },
        ].map((s, i) => (
          <div key={s.label} className={`bg-white rounded-2xl p-5 shadow-sm border border-slate-100 animate-fade-in-up delay-${(i + 1) * 100}`}>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-slate-500 text-xs font-medium">{s.label}</p>
                <p className="text-3xl font-bold mt-1 text-slate-800" style={{ fontFamily: 'var(--font-display)' }}>{s.value}</p>
              </div>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${s.bg}`}>
                <i className={`fa-solid ${s.icon} ${s.color} text-sm`} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Recent complaints */}
        <div className="md:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-100 animate-fade-in-up delay-200">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
            <h2 className="text-base font-semibold text-slate-800" style={{ fontFamily: 'var(--font-display)' }}>Recent Complaints</h2>
            <button onClick={() => navigate('/student/complaints')} className="text-sky-600 text-sm font-medium hover:underline">View all</button>
          </div>

          {recent.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <i className="fa-solid fa-face-smile text-4xl mb-3 block text-slate-200" />
              <p className="text-sm">No complaints yet. You're good!</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-50">
              {recent.map(c => {
                const sc = statusConfig[c.status];
                const cc = categoryConfig[c.category];
                return (
                  <div key={c.id} className="flex items-start gap-4 px-6 py-4 hover:bg-slate-50 cursor-pointer transition-colors" onClick={() => navigate('/student/complaints')}>
                    <div className="w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center bg-slate-100">
                      <i className={`fa-solid ${cc.icon} ${cc.color} text-sm`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-slate-800 truncate">{c.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{cc.label} · {formatDate(c.createdAt)}</p>
                      {c.adminNote && (
                        <p className="text-xs text-sky-600 mt-1"><i className="fa-solid fa-note-sticky mr-1" />{c.adminNote}</p>
                      )}
                    </div>
                    <span className={`flex-shrink-0 text-xs font-medium px-2.5 py-1 rounded-full ${sc.bg} ${sc.color}`}>
                      {sc.label}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Quick actions + Info */}
        <div className="space-y-4">
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 animate-fade-in-up delay-300">
            <h2 className="text-sm font-semibold text-slate-700 mb-4" style={{ fontFamily: 'var(--font-display)' }}>Quick Actions</h2>
            <div className="space-y-2">
              {[
                { label: 'File a Complaint', icon: 'fa-pen-to-square', to: '/student/file-complaint', color: 'bg-sky-500 text-white hover:bg-sky-600' },
                { label: 'View My Complaints', icon: 'fa-list', to: '/student/complaints', color: 'bg-slate-100 text-slate-700 hover:bg-slate-200' },
                { label: 'Contact Support', icon: 'fa-headset', to: '/student/contact', color: 'bg-slate-100 text-slate-700 hover:bg-slate-200' },
              ].map(a => (
                <button key={a.label} onClick={() => navigate(a.to)} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all text-left ${a.color}`}>
                  <i className={`fa-solid ${a.icon}`} />
                  {a.label}
                </button>
              ))}
            </div>
          </div>

          {student && (
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 animate-fade-in-up delay-400">
              <h2 className="text-sm font-semibold text-slate-700 mb-3" style={{ fontFamily: 'var(--font-display)' }}>My Details</h2>
              <div className="space-y-2.5">
                {[
                  { icon: 'fa-id-badge', val: student.rollNumber },
                  { icon: 'fa-phone', val: student.phone },
                  { icon: 'fa-building', val: `${student.hostelBlock}, ${student.roomNumber}` },
                ].map(d => (
                  <div key={d.icon} className="flex items-center gap-2 text-xs text-slate-600">
                    <i className={`fa-solid ${d.icon} text-slate-400 w-4`} />
                    {d.val}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
