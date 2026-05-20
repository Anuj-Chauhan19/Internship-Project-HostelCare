import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { db } from '../../data/mockData';
import { getInitials, getAvatarColor, formatDate, statusConfig, categoryConfig } from '../../utils/helpers';

export default function StudentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const student = id ? db.getStudent(id) : null;
  const complaints = id ? db.getComplaintsByStudent(id) : [];

  if (!student) return (
    <div className="p-6 text-center py-20 text-slate-400">
      <i className="fa-solid fa-user-slash text-5xl mb-4 block" />
      <p>Student not found</p>
    </div>
  );

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="animate-fade-in-up">
        <button onClick={() => navigate('/admin/students')} className="flex items-center gap-2 text-slate-500 hover:text-slate-800 text-sm mb-4 transition-colors">
          <i className="fa-solid fa-arrow-left" /> Back to Students
        </button>
      </div>

      {/* Profile card */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden animate-fade-in-up">
        <div className="h-24" style={{ background: 'linear-gradient(135deg, #0f172a, #1e3a5f)' }} />
        <div className="px-6 pb-6">
          <div className="flex items-end justify-between -mt-10 mb-4">
            <div className={`w-20 h-20 rounded-2xl border-4 border-white flex items-center justify-center text-white text-2xl font-bold shadow-lg ${getAvatarColor(student.id)}`} style={{ fontFamily: 'var(--font-display)' }}>
              {getInitials(student.name)}
            </div>
            <div className="flex gap-2 mt-12">
              <button onClick={() => navigate(`/admin/students/${student.id}/edit`)} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-50 text-sky-700 text-sm font-medium hover:bg-sky-100 transition-colors border border-sky-200">
                <i className="fa-solid fa-pen-to-square" /> Edit
              </button>
            </div>
          </div>

          <h1 className="text-2xl font-bold text-slate-900" style={{ fontFamily: 'var(--font-display)' }}>{student.name}</h1>
          <p className="text-slate-500 text-sm">{student.email}</p>
          <div className="flex items-center gap-3 mt-2">
            <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${student.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
              {student.status === 'active' ? '● Active' : '○ Inactive'}
            </span>
            <span className="text-xs text-slate-400">Roll: {student.rollNumber}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Info cards */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 animate-fade-in-up delay-100">
          <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-4">Personal Details</h2>
          {[
            { icon: 'fa-phone', label: 'Phone', val: student.phone },
            { icon: 'fa-envelope', label: 'Email', val: student.email },
            { icon: 'fa-calendar', label: 'Joined', val: formatDate(student.joinDate) },
          ].map(item => (
            <div key={item.label} className="flex items-center gap-3 py-2.5 border-b border-slate-50 last:border-0">
              <i className={`fa-solid ${item.icon} text-slate-400 w-4 text-sm`} />
              <div>
                <p className="text-xs text-slate-400">{item.label}</p>
                <p className="text-sm font-medium text-slate-800">{item.val}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 animate-fade-in-up delay-200">
          <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-4">Academic & Hostel</h2>
          {[
            { icon: 'fa-graduation-cap', label: 'Course', val: student.course },
            { icon: 'fa-layer-group', label: 'Year', val: `Year ${student.year}` },
            { icon: 'fa-building', label: 'Block', val: student.hostelBlock },
            { icon: 'fa-door-open', label: 'Room', val: student.roomNumber },
          ].map(item => (
            <div key={item.label} className="flex items-center gap-3 py-2.5 border-b border-slate-50 last:border-0">
              <i className={`fa-solid ${item.icon} text-slate-400 w-4 text-sm`} />
              <div>
                <p className="text-xs text-slate-400">{item.label}</p>
                <p className="text-sm font-medium text-slate-800">{item.val}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Complaints */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 animate-fade-in-up delay-300">
        <div className="p-6 border-b border-slate-100">
          <h2 className="text-base font-semibold text-slate-800" style={{ fontFamily: 'var(--font-display)' }}>Complaints ({complaints.length})</h2>
        </div>
        {complaints.length === 0 ? (
          <div className="text-center py-10 text-slate-400">
            <i className="fa-solid fa-circle-check text-3xl mb-2 block text-emerald-300" />
            <p className="text-sm">No complaints filed</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-50">
            {complaints.map(c => {
              const sc = statusConfig[c.status];
              const cc = categoryConfig[c.category];
              return (
                <div key={c.id} className="flex items-start gap-4 px-6 py-4">
                  <div className="w-9 h-9 rounded-xl flex-shrink-0 flex items-center justify-center bg-slate-100">
                    <i className={`fa-solid ${cc.icon} ${cc.color} text-sm`} />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-slate-800">{c.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{c.description}</p>
                    <p className="text-xs text-slate-400 mt-1">{formatDate(c.createdAt)}</p>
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
    </div>
  );
}
