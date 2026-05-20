import React, { useMemo } from 'react';
import { db } from '../../data/mockData';
import { statusConfig, categoryConfig } from '../../utils/helpers';

export default function AdminReports() {
  const complaints = db.getComplaints();
  const students = db.getStudents();

  const stats = useMemo(() => {
    const byStatus = { pending: 0, in_progress: 0, completed: 0, rejected: 0 };
    const byCategory: Record<string, number> = {};
    const byBlock: Record<string, number> = {};
    const byPriority = { low: 0, medium: 0, high: 0 };

    complaints.forEach(c => {
      byStatus[c.status]++;
      byCategory[c.category] = (byCategory[c.category] || 0) + 1;
      byBlock[c.hostelBlock] = (byBlock[c.hostelBlock] || 0) + 1;
      byPriority[c.priority]++;
    });

    return { byStatus, byCategory, byBlock, byPriority };
  }, []);

  const resolutionRate = Math.round((stats.byStatus.completed / complaints.length) * 100);

  return (
    <div className="p-6 space-y-6">
      <div className="animate-fade-in-up">
        <h1 className="text-2xl font-bold text-slate-900" style={{ fontFamily: 'var(--font-display)' }}>Reports & Analytics</h1>
        <p className="text-slate-500 text-sm mt-1">Overview of hostel grievance statistics</p>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 animate-fade-in-up delay-100">
        {[
          { label: 'Resolution Rate', value: `${resolutionRate}%`, icon: 'fa-chart-pie', color: 'text-emerald-600', bg: 'bg-emerald-100' },
          { label: 'Total Complaints', value: complaints.length, icon: 'fa-flag', color: 'text-blue-600', bg: 'bg-blue-100' },
          { label: 'High Priority', value: stats.byPriority.high, icon: 'fa-triangle-exclamation', color: 'text-rose-600', bg: 'bg-rose-100' },
          { label: 'Active Students', value: students.filter(s => s.status === 'active').length, icon: 'fa-users', color: 'text-violet-600', bg: 'bg-violet-100' },
        ].map(k => (
          <div key={k.label} className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-slate-500 text-xs font-medium">{k.label}</p>
                <p className="text-3xl font-bold mt-1 text-slate-800" style={{ fontFamily: 'var(--font-display)' }}>{k.value}</p>
              </div>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${k.bg}`}>
                <i className={`fa-solid ${k.icon} ${k.color} text-sm`} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* By Status */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 animate-fade-in-up delay-200">
          <h2 className="text-base font-semibold text-slate-800 mb-5" style={{ fontFamily: 'var(--font-display)' }}>By Status</h2>
          <div className="space-y-4">
            {Object.entries(stats.byStatus).map(([status, count]) => {
              const sc = statusConfig[status as keyof typeof statusConfig];
              const pct = complaints.length ? Math.round((count / complaints.length) * 100) : 0;
              return (
                <div key={status}>
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${sc.bg} ${sc.color}`}>{sc.label}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-bold text-slate-800">{count}</span>
                      <span className="text-xs text-slate-400 ml-1">({pct}%)</span>
                    </div>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full transition-all ${
                      status === 'pending' ? 'bg-amber-400' :
                      status === 'in_progress' ? 'bg-sky-400' :
                      status === 'completed' ? 'bg-emerald-400' : 'bg-rose-400'
                    }`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* By Category */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 animate-fade-in-up delay-300">
          <h2 className="text-base font-semibold text-slate-800 mb-5" style={{ fontFamily: 'var(--font-display)' }}>By Category</h2>
          <div className="space-y-3">
            {Object.entries(stats.byCategory).sort((a, b) => b[1] - a[1]).map(([cat, count]) => {
              const cc = categoryConfig[cat as keyof typeof categoryConfig];
              const pct = complaints.length ? Math.round((count / complaints.length) * 100) : 0;
              return (
                <div key={cat} className="flex items-center gap-3">
                  <i className={`fa-solid ${cc.icon} ${cc.color} text-sm w-4`} />
                  <div className="flex-1">
                    <div className="flex justify-between mb-1">
                      <span className="text-xs font-medium text-slate-700">{cc.label}</span>
                      <span className="text-xs text-slate-500">{count}</span>
                    </div>
                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-sky-400 rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* By Block */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 animate-fade-in-up delay-200">
          <h2 className="text-base font-semibold text-slate-800 mb-5" style={{ fontFamily: 'var(--font-display)' }}>Complaints by Hostel Block</h2>
          <div className="space-y-4">
            {Object.entries(stats.byBlock).map(([block, count]) => {
              const pct = complaints.length ? Math.round((count / complaints.length) * 100) : 0;
              return (
                <div key={block}>
                  <div className="flex justify-between mb-1.5">
                    <span className="text-sm font-medium text-slate-700">{block}</span>
                    <span className="text-sm font-bold text-slate-800">{count} <span className="text-xs font-normal text-slate-400">({pct}%)</span></span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-violet-400 rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Priority */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 animate-fade-in-up delay-300">
          <h2 className="text-base font-semibold text-slate-800 mb-5" style={{ fontFamily: 'var(--font-display)' }}>Priority Distribution</h2>
          <div className="space-y-4">
            {[
              { key: 'high', label: 'High Priority', color: 'bg-rose-400', text: 'text-rose-600', bg: 'bg-rose-50', count: stats.byPriority.high },
              { key: 'medium', label: 'Medium Priority', color: 'bg-amber-400', text: 'text-amber-600', bg: 'bg-amber-50', count: stats.byPriority.medium },
              { key: 'low', label: 'Low Priority', color: 'bg-slate-300', text: 'text-slate-500', bg: 'bg-slate-50', count: stats.byPriority.low },
            ].map(p => {
              const pct = complaints.length ? Math.round((p.count / complaints.length) * 100) : 0;
              return (
                <div key={p.key} className={`p-4 rounded-xl ${p.bg}`}>
                  <div className="flex justify-between mb-2">
                    <span className={`text-sm font-semibold ${p.text}`}>{p.label}</span>
                    <span className="text-sm font-bold text-slate-800">{p.count} <span className="text-xs font-normal text-slate-400">({pct}%)</span></span>
                  </div>
                  <div className="h-2 bg-white/50 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${p.color}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
