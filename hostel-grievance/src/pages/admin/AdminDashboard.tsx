import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { db } from '../../data/mockData';
import { statusConfig, categoryConfig, formatDate } from '../../utils/helpers';
import { ComplaintStatus } from '../../types';

const StatCard = ({ icon, label, value, color, bg, delta }: any) => (
  <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 animate-fade-in-up hover:shadow-md transition-shadow">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-slate-500 text-sm font-medium">{label}</p>
        <p className="text-3xl font-bold mt-1 text-slate-800" style={{ fontFamily: 'var(--font-display)' }}>{value}</p>
        {delta !== undefined && (
          <p className="text-xs mt-1 text-emerald-600"><i className="fa-solid fa-arrow-up mr-1" />{delta} this month</p>
        )}
      </div>
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${bg}`}>
        <i className={`fa-solid ${icon} ${color} text-lg`} />
      </div>
    </div>
  </div>
);

export default function AdminDashboard() {
  const navigate = useNavigate();
  const students = db.getStudents();
  const complaints = db.getComplaints();

  const stats = useMemo(() => ({
    total: complaints.length,
    pending: complaints.filter(c => c.status === 'pending').length,
    inProgress: complaints.filter(c => c.status === 'in_progress').length,
    completed: complaints.filter(c => c.status === 'completed').length,
    rejected: complaints.filter(c => c.status === 'rejected').length,
    students: students.length,
    activeStudents: students.filter(s => s.status === 'active').length,
  }), []);

  const recentComplaints = complaints.slice().sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 5);

  const categoryBreakdown = useMemo(() => {
    const counts: Record<string, number> = {};
    complaints.forEach(c => { counts[c.category] = (counts[c.category] || 0) + 1; });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5);
  }, []);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="animate-fade-in-up">
        <h1 className="text-2xl font-bold text-slate-900" style={{ fontFamily: 'var(--font-display)' }}>Dashboard</h1>
        <p className="text-slate-500 text-sm mt-1">Overview of hostel grievance system</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon="fa-users" label="Total Students" value={stats.students} color="text-violet-600" bg="bg-violet-100" delta={2} />
        <StatCard icon="fa-flag" label="Total Complaints" value={stats.total} color="text-blue-600" bg="bg-blue-100" delta={8} />
        <StatCard icon="fa-clock" label="Pending" value={stats.pending} color="text-amber-600" bg="bg-amber-100" />
        <StatCard icon="fa-circle-check" label="Resolved" value={stats.completed} color="text-emerald-600" bg="bg-emerald-100" delta={3} />
      </div>

      {/* Secondary stats */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard icon="fa-spinner" label="In Progress" value={stats.inProgress} color="text-sky-600" bg="bg-sky-100" />
        <StatCard icon="fa-circle-xmark" label="Rejected" value={stats.rejected} color="text-rose-600" bg="bg-rose-100" />
        <StatCard icon="fa-user-check" label="Active Students" value={stats.activeStudents} color="text-teal-600" bg="bg-teal-100" />
      </div>

      {/* Status distribution bar */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 animate-fade-in-up delay-100">
        <h2 className="text-base font-semibold text-slate-800 mb-4" style={{ fontFamily: 'var(--font-display)' }}>Complaint Status Overview</h2>
        <div className="flex rounded-full overflow-hidden h-4 gap-px">
          {([
            { status: 'pending' as ComplaintStatus, count: stats.pending },
            { status: 'in_progress' as ComplaintStatus, count: stats.inProgress },
            { status: 'completed' as ComplaintStatus, count: stats.completed },
            { status: 'rejected' as ComplaintStatus, count: stats.rejected },
          ]).filter(s => s.count > 0).map(({ status, count }) => (
            <div
              key={status}
              style={{ width: `${(count / stats.total) * 100}%` }}
              className={`h-full ${
                status === 'pending' ? 'bg-amber-400' :
                status === 'in_progress' ? 'bg-sky-400' :
                status === 'completed' ? 'bg-emerald-400' : 'bg-rose-400'
              } transition-all`}
              title={`${statusConfig[status].label}: ${count}`}
            />
          ))}
        </div>
        <div className="flex flex-wrap gap-4 mt-4">
          {[
            { status: 'pending' as ComplaintStatus, count: stats.pending },
            { status: 'in_progress' as ComplaintStatus, count: stats.inProgress },
            { status: 'completed' as ComplaintStatus, count: stats.completed },
            { status: 'rejected' as ComplaintStatus, count: stats.rejected },
          ].map(({ status, count }) => (
            <div key={status} className="flex items-center gap-2">
              <div className={`w-2.5 h-2.5 rounded-full ${
                status === 'pending' ? 'bg-amber-400' :
                status === 'in_progress' ? 'bg-sky-400' :
                status === 'completed' ? 'bg-emerald-400' : 'bg-rose-400'
              }`} />
              <span className="text-xs text-slate-600">{statusConfig[status].label} ({count})</span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent Complaints */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-100 animate-fade-in-up delay-200">
          <div className="flex items-center justify-between p-6 border-b border-slate-100">
            <h2 className="text-base font-semibold text-slate-800" style={{ fontFamily: 'var(--font-display)' }}>Recent Complaints</h2>
            <button onClick={() => navigate('/admin/complaints')} className="text-sky-600 text-sm font-medium hover:underline">View all</button>
          </div>
          <div className="divide-y divide-slate-50">
            {recentComplaints.map(c => {
              const sc = statusConfig[c.status];
              const cc = categoryConfig[c.category];
              return (
                <div key={c.id} className="flex items-start gap-4 px-6 py-4 hover:bg-slate-50 cursor-pointer transition-colors" onClick={() => navigate('/admin/complaints')}>
                  <div className={`w-9 h-9 rounded-xl flex-shrink-0 flex items-center justify-center bg-slate-100`}>
                    <i className={`fa-solid ${cc.icon} ${cc.color} text-sm`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-800 truncate">{c.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{c.studentName} · {c.roomNumber}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{formatDate(c.createdAt)}</p>
                  </div>
                  <span className={`flex-shrink-0 text-xs font-medium px-2.5 py-1 rounded-full ${sc.bg} ${sc.color}`}>
                    {sc.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Category breakdown */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 animate-fade-in-up delay-300">
          <div className="p-6 border-b border-slate-100">
            <h2 className="text-base font-semibold text-slate-800" style={{ fontFamily: 'var(--font-display)' }}>Top Categories</h2>
          </div>
          <div className="p-6 space-y-4">
            {categoryBreakdown.map(([cat, count]) => {
              const cc = categoryConfig[cat as keyof typeof categoryConfig];
              const pct = Math.round((count / complaints.length) * 100);
              return (
                <div key={cat}>
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <i className={`fa-solid ${cc.icon} ${cc.color} text-xs`} />
                      <span className="text-xs font-medium text-slate-700">{cc.label}</span>
                    </div>
                    <span className="text-xs text-slate-500">{count}</span>
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-sky-400 rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quick actions */}
          <div className="px-6 pb-6 space-y-2">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3">Quick Actions</p>
            <button onClick={() => navigate('/admin/students/add')} className="w-full flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-white transition-all" style={{ background: 'linear-gradient(135deg, #0ea5e9, #6366f1)' }}>
              <i className="fa-solid fa-user-plus" />
              Add New Student
            </button>
            <button onClick={() => navigate('/admin/complaints')} className="w-full flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 transition-all">
              <i className="fa-solid fa-list-check" />
              Manage Complaints
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
