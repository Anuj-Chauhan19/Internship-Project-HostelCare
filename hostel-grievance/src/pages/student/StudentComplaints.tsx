import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../data/mockData';
import { Complaint, ComplaintStatus } from '../../types';
import { statusConfig, categoryConfig, priorityConfig, formatDateTime } from '../../utils/helpers';

const STATUS_TABS: { label: string; value: ComplaintStatus | 'all' }[] = [
  { label: 'All', value: 'all' },
  { label: 'Pending', value: 'pending' },
  { label: 'In Progress', value: 'in_progress' },
  { label: 'Completed', value: 'completed' },
  { label: 'Rejected', value: 'rejected' },
];

export default function StudentComplaints() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState<ComplaintStatus | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Complaint | null>(null);

  const allComplaints = user?.studentId ? db.getComplaintsByStudent(user.studentId) : [];

  const filtered = useMemo(() => allComplaints.filter(c => {
    const q = search.toLowerCase();
    return (statusFilter === 'all' || c.status === statusFilter)
      && (categoryFilter === 'all' || c.category === categoryFilter)
      && (c.title.toLowerCase().includes(q) || c.description.toLowerCase().includes(q));
  }), [allComplaints, statusFilter, categoryFilter, search]);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between animate-fade-in-up">
        <div>
          <h1 className="text-2xl font-bold text-slate-900" style={{ fontFamily: 'var(--font-display)' }}>My Complaints</h1>
          <p className="text-slate-500 text-sm mt-1">{allComplaints.length} complaints filed</p>
        </div>
        <button
          onClick={() => navigate('/student/file-complaint')}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-white text-sm font-semibold hover:opacity-90"
          style={{ background: 'linear-gradient(135deg, #0ea5e9, #6366f1)' }}
        >
          <i className="fa-solid fa-plus" />
          New Complaint
        </button>
      </div>

      {/* Status tabs */}
      <div className="flex flex-wrap gap-2 animate-fade-in-up delay-100">
        {STATUS_TABS.map(tab => {
          const count = tab.value === 'all' ? allComplaints.length : allComplaints.filter(c => c.status === tab.value).length;
          return (
            <button
              key={tab.value}
              onClick={() => setStatusFilter(tab.value)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium border transition-all ${statusFilter === tab.value ? 'bg-sky-500 text-white border-sky-500' : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'}`}
            >
              {tab.label}
              <span className={`text-xs px-1.5 py-0.5 rounded-lg font-semibold ${statusFilter === tab.value ? 'bg-sky-400 text-white' : 'bg-slate-100 text-slate-500'}`}>{count}</span>
            </button>
          );
        })}
      </div>

      {/* Search & category */}
      <div className="flex flex-col sm:flex-row gap-3 animate-fade-in-up delay-200">
        <div className="relative flex-1">
          <i className="fa-solid fa-magnifying-glass absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm" />
          <input type="text" placeholder="Search your complaints..." value={search} onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm outline-none focus:ring-2 focus:ring-sky-500" />
        </div>
        <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}
          className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm outline-none focus:ring-2 focus:ring-sky-500">
          <option value="all">All Categories</option>
          {Object.entries(categoryConfig).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
      </div>

      {/* Results */}
      <div className="space-y-3 animate-fade-in-up delay-300">
        {filtered.length === 0 ? (
          <div className="bg-white rounded-2xl p-16 text-center border border-slate-100">
            <i className="fa-solid fa-inbox text-5xl text-slate-200 mb-4 block" />
            <p className="text-slate-500 font-medium">No complaints found</p>
            <p className="text-slate-400 text-sm mt-1">
              {statusFilter !== 'all' ? `No ${statusConfig[statusFilter as ComplaintStatus]?.label} complaints` : 'You haven\'t filed any complaints yet'}
            </p>
            <button onClick={() => navigate('/student/file-complaint')} className="mt-4 px-5 py-2.5 rounded-xl text-white text-sm font-semibold hover:opacity-90" style={{ background: 'linear-gradient(135deg, #0ea5e9, #6366f1)' }}>
              File First Complaint
            </button>
          </div>
        ) : filtered.map(c => {
          const sc = statusConfig[c.status];
          const cc = categoryConfig[c.category];
          const pc = priorityConfig[c.priority];
          return (
            <div key={c.id} onClick={() => setSelected(c)}
              className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 cursor-pointer hover:border-sky-200 hover:shadow-md transition-all">
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-xl flex-shrink-0 flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #f0f9ff, #e0f2fe)' }}>
                  <i className={`fa-solid ${cc.icon} ${cc.color}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 flex-wrap">
                    <h3 className="text-sm font-semibold text-slate-900">{c.title}</h3>
                    <span className={`flex-shrink-0 text-xs font-medium px-2.5 py-1 rounded-full ${sc.bg} ${sc.color} flex items-center gap-1`}>
                      <i className={`fa-solid ${sc.icon} text-xs`} />
                      {sc.label}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">{c.description}</p>

                  {c.adminNote && (
                    <div className="mt-2 p-2 rounded-lg bg-sky-50 border border-sky-100">
                      <p className="text-xs text-sky-700"><i className="fa-solid fa-note-sticky mr-1" /><span className="font-medium">Admin Note:</span> {c.adminNote}</p>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-3 mt-3">
                    <span className="text-xs text-slate-400"><i className="fa-solid fa-tag mr-1" />{cc.label}</span>
                    <span className={`text-xs font-medium flex items-center gap-1 ${pc.color}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${pc.dot}`} />{pc.label}
                    </span>
                    <span className="text-xs text-slate-400"><i className="fa-solid fa-clock mr-1" />{formatDateTime(c.createdAt)}</span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Detail modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/40 animate-fade-in" onClick={() => setSelected(null)}>
          <div className="bg-white rounded-t-3xl sm:rounded-2xl w-full sm:max-w-lg shadow-2xl animate-fade-in-up max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="sticky top-0 bg-white rounded-t-3xl sm:rounded-t-2xl border-b border-slate-100 px-6 py-4 flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900" style={{ fontFamily: 'var(--font-display)' }}>Complaint Detail</h2>
              <button onClick={() => setSelected(null)} className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200">
                <i className="fa-solid fa-xmark" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              {/* Status banner */}
              <div className={`flex items-center gap-3 p-3 rounded-xl ${statusConfig[selected.status].bg}`}>
                <i className={`fa-solid ${statusConfig[selected.status].icon} ${statusConfig[selected.status].color}`} />
                <div>
                  <p className={`text-sm font-semibold ${statusConfig[selected.status].color}`}>{statusConfig[selected.status].label}</p>
                  <p className="text-xs text-slate-500">Last updated: {formatDateTime(selected.updatedAt)}</p>
                </div>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <i className={`fa-solid ${categoryConfig[selected.category].icon} ${categoryConfig[selected.category].color} text-sm`} />
                  <span className="text-xs font-medium text-slate-500">{categoryConfig[selected.category].label}</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900" style={{ fontFamily: 'var(--font-display)' }}>{selected.title}</h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">{selected.description}</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-slate-50 rounded-xl">
                  <p className="text-xs text-slate-400">Priority</p>
                  <p className={`text-sm font-semibold mt-0.5 flex items-center gap-1.5 ${priorityConfig[selected.priority].color}`}>
                    <span className={`w-2 h-2 rounded-full ${priorityConfig[selected.priority].dot}`} />
                    {priorityConfig[selected.priority].label}
                  </p>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl">
                  <p className="text-xs text-slate-400">Filed on</p>
                  <p className="text-sm font-semibold text-slate-800 mt-0.5">{formatDateTime(selected.createdAt)}</p>
                </div>
              </div>

              {selected.adminNote && (
                <div className="p-4 rounded-xl bg-blue-50 border border-blue-100">
                  <p className="text-xs font-semibold text-blue-700 mb-1"><i className="fa-solid fa-comment-dots mr-1" />Response from Admin</p>
                  <p className="text-sm text-blue-700">{selected.adminNote}</p>
                </div>
              )}

              <button onClick={() => setSelected(null)} className="w-full py-2.5 rounded-xl bg-slate-100 text-slate-700 text-sm font-medium hover:bg-slate-200 transition-colors">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
