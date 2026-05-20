import React, { useState, useMemo } from 'react';
import { db } from '../../data/mockData';
import { Complaint, ComplaintStatus } from '../../types';
import { statusConfig, categoryConfig, priorityConfig, formatDateTime } from '../../utils/helpers';
import { toast } from 'react-toastify';

const STATUS_FILTERS: { label: string; value: ComplaintStatus | 'all' }[] = [
  { label: 'All', value: 'all' },
  { label: 'Pending', value: 'pending' },
  { label: 'In Progress', value: 'in_progress' },
  { label: 'Completed', value: 'completed' },
  { label: 'Rejected', value: 'rejected' },
];

export default function AdminComplaints() {
  const [complaints, setComplaints] = useState<Complaint[]>(db.getComplaints());
  const [statusFilter, setStatusFilter] = useState<ComplaintStatus | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Complaint | null>(null);
  const [noteText, setNoteText] = useState('');
  const [newStatus, setNewStatus] = useState<ComplaintStatus>('pending');

  const filtered = useMemo(() => complaints.filter(c => {
    const q = search.toLowerCase();
    return (statusFilter === 'all' || c.status === statusFilter)
      && (categoryFilter === 'all' || c.category === categoryFilter)
      && (c.title.toLowerCase().includes(q) || c.studentName.toLowerCase().includes(q) || c.roomNumber.toLowerCase().includes(q));
  }), [complaints, statusFilter, categoryFilter, search]);

  const openDetail = (c: Complaint) => {
    setSelected(c);
    setNoteText(c.adminNote || '');
    setNewStatus(c.status);
  };

  const handleUpdate = () => {
    if (!selected) return;
    db.updateComplaint(selected.id, { status: newStatus, adminNote: noteText, updatedAt: new Date().toISOString() });
    setComplaints(db.getComplaints());
    setSelected(null);
    toast.success('Complaint updated');
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="animate-fade-in-up">
        <h1 className="text-2xl font-bold text-slate-900" style={{ fontFamily: 'var(--font-display)' }}>Complaints</h1>
        <p className="text-slate-500 text-sm mt-1">{complaints.length} total complaints</p>
      </div>

      {/* Status tabs */}
      <div className="flex flex-wrap gap-2 animate-fade-in-up delay-100">
        {STATUS_FILTERS.map(f => {
          const count = f.value === 'all' ? complaints.length : complaints.filter(c => c.status === f.value).length;
          return (
            <button
              key={f.value}
              onClick={() => setStatusFilter(f.value)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border transition-all ${statusFilter === f.value ? 'bg-sky-500 text-white border-sky-500 shadow-sm' : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'}`}
            >
              {f.label}
              <span className={`text-xs px-1.5 py-0.5 rounded-md ${statusFilter === f.value ? 'bg-sky-400' : 'bg-slate-100'}`}>{count}</span>
            </button>
          );
        })}
      </div>

      {/* Search & category filter */}
      <div className="flex flex-col sm:flex-row gap-3 animate-fade-in-up delay-200">
        <div className="relative flex-1">
          <i className="fa-solid fa-magnifying-glass absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm" />
          <input type="text" placeholder="Search complaints..." value={search} onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500" />
        </div>
        <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}
          className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm outline-none focus:ring-2 focus:ring-sky-500">
          <option value="all">All Categories</option>
          {Object.entries(categoryConfig).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
      </div>

      {/* Complaint cards */}
      <div className="space-y-3 animate-fade-in-up delay-300">
        {filtered.length === 0 ? (
          <div className="bg-white rounded-2xl p-16 text-center text-slate-400 border border-slate-100">
            <i className="fa-solid fa-flag text-4xl mb-3 block" />
            <p>No complaints found</p>
          </div>
        ) : filtered.map(c => {
          const sc = statusConfig[c.status];
          const cc = categoryConfig[c.category];
          const pc = priorityConfig[c.priority];
          return (
            <div key={c.id} onClick={() => openDetail(c)}
              className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 cursor-pointer hover:border-sky-200 hover:shadow-md transition-all group">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center bg-slate-100 group-hover:bg-sky-50 transition-colors">
                  <i className={`fa-solid ${cc.icon} ${cc.color} text-sm`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{c.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{c.studentName} · {c.roomNumber} · {c.hostelBlock}</p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full flex items-center gap-1 ${pc.bg} ${pc.color}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${pc.dot}`} />{pc.label}
                      </span>
                      <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${sc.bg} ${sc.color}`}>
                        {sc.label}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-500 mt-2 line-clamp-2">{c.description}</p>
                  <div className="flex items-center gap-4 mt-3">
                    <span className="text-xs text-slate-400"><i className="fa-solid fa-tag mr-1" />{cc.label}</span>
                    <span className="text-xs text-slate-400"><i className="fa-solid fa-clock mr-1" />{formatDateTime(c.createdAt)}</span>
                    {c.adminNote && <span className="text-xs text-sky-500"><i className="fa-solid fa-note-sticky mr-1" />Note added</span>}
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
            {/* Modal header */}
            <div className="sticky top-0 bg-white rounded-t-3xl sm:rounded-t-2xl border-b border-slate-100 px-6 py-4 flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900" style={{ fontFamily: 'var(--font-display)' }}>Manage Complaint</h2>
              <button onClick={() => setSelected(null)} className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200">
                <i className="fa-solid fa-xmark" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {/* Complaint info */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <i className={`fa-solid ${categoryConfig[selected.category].icon} ${categoryConfig[selected.category].color} text-sm`} />
                  <span className="text-xs text-slate-500 font-medium">{categoryConfig[selected.category].label}</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900" style={{ fontFamily: 'var(--font-display)' }}>{selected.title}</h3>
                <p className="text-xs text-slate-500 mt-1">{selected.studentName} · {selected.roomNumber} · {formatDateTime(selected.createdAt)}</p>
                <p className="text-sm text-slate-700 mt-3 leading-relaxed">{selected.description}</p>
              </div>

              {/* Priority */}
              <div className="flex items-center gap-3">
                <span className="text-xs font-medium text-slate-500">Priority:</span>
                <span className={`text-xs font-medium px-2.5 py-1 rounded-full flex items-center gap-1.5 ${priorityConfig[selected.priority].bg} ${priorityConfig[selected.priority].color}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${priorityConfig[selected.priority].dot}`} />
                  {priorityConfig[selected.priority].label}
                </span>
              </div>

              {/* Update status */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Update Status</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['pending', 'in_progress', 'completed', 'rejected'] as ComplaintStatus[]).map(s => {
                    const sc = statusConfig[s];
                    return (
                      <button key={s} onClick={() => setNewStatus(s)}
                        className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-medium border-2 transition-all ${newStatus === s ? `${sc.bg} ${sc.color} border-current` : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300'}`}>
                        <i className={`fa-solid ${sc.icon}`} />
                        {sc.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Admin note */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Admin Note</label>
                <textarea
                  value={noteText}
                  onChange={e => setNoteText(e.target.value)}
                  placeholder="Add a note for the student..."
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 resize-none"
                />
              </div>

              <div className="flex gap-3">
                <button onClick={() => setSelected(null)} className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-medium hover:bg-slate-50">Cancel</button>
                <button onClick={handleUpdate} className="flex-1 py-2.5 rounded-xl text-white text-sm font-semibold hover:opacity-90" style={{ background: 'linear-gradient(135deg, #0ea5e9, #6366f1)' }}>
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
