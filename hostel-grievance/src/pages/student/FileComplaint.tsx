import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../data/mockData';
import { Complaint, ComplaintCategory, Priority } from '../../types';
import { categoryConfig, generateId } from '../../utils/helpers';
import { toast } from 'react-toastify';

const CATEGORIES = Object.entries(categoryConfig) as [ComplaintCategory, typeof categoryConfig[ComplaintCategory]][];

export default function FileComplaint() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const student = user?.studentId ? db.getStudent(user.studentId) : null;

  const [form, setForm] = useState({
    title: '',
    category: '' as ComplaintCategory | '',
    priority: 'medium' as Priority,
    description: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.title.trim()) e.title = 'Please enter a complaint title';
    if (!form.category) e.category = 'Please select a category';
    if (!form.description.trim() || form.description.trim().length < 20) e.description = 'Description must be at least 20 characters';
    return e;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    setSubmitting(true);

    await new Promise(r => setTimeout(r, 800)); // simulate async

    if (!student) { toast.error('Student not found'); setSubmitting(false); return; }

    const complaint: Complaint = {
      id: generateId(),
      studentId: student.id,
      studentName: student.name,
      roomNumber: student.roomNumber,
      hostelBlock: student.hostelBlock,
      title: form.title,
      description: form.description,
      category: form.category as ComplaintCategory,
      status: 'pending',
      priority: form.priority,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    db.addComplaint(complaint);
    setSubmitting(false);
    setSuccess(true);
  };

  if (success) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center animate-fade-in-up">
        <div className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-6">
          <i className="fa-solid fa-circle-check text-emerald-500 text-4xl" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2" style={{ fontFamily: 'var(--font-display)' }}>Complaint Filed!</h2>
        <p className="text-slate-500 mb-8">Your complaint has been submitted successfully. The hostel administration will review it and respond shortly.</p>
        <div className="flex gap-3 justify-center">
          <button onClick={() => navigate('/student/complaints')} className="px-6 py-2.5 rounded-xl text-white text-sm font-semibold hover:opacity-90" style={{ background: 'linear-gradient(135deg, #0ea5e9, #6366f1)' }}>
            View My Complaints
          </button>
          <button onClick={() => { setSuccess(false); setForm({ title: '', category: '', priority: 'medium', description: '' }); }}
            className="px-6 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-medium hover:bg-slate-50">
            File Another
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="animate-fade-in-up">
        <h1 className="text-2xl font-bold text-slate-900" style={{ fontFamily: 'var(--font-display)' }}>File a Complaint</h1>
        <p className="text-slate-500 text-sm mt-1">Describe your issue and we'll work to resolve it quickly</p>
      </div>

      {/* Info strip */}
      {student && (
        <div className="bg-sky-50 border border-sky-200 rounded-2xl px-5 py-3.5 flex flex-wrap gap-4 animate-fade-in-up delay-100">
          {[
            { icon: 'fa-user', val: student.name },
            { icon: 'fa-door-open', val: student.roomNumber },
            { icon: 'fa-building', val: student.hostelBlock },
          ].map(d => (
            <div key={d.icon} className="flex items-center gap-2 text-sky-700 text-sm">
              <i className={`fa-solid ${d.icon} text-sky-400`} />
              {d.val}
            </div>
          ))}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5 animate-fade-in-up delay-200">
        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Complaint Title *</label>
          <input
            type="text"
            value={form.title}
            onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
            placeholder="Brief summary of the issue..."
            className={`w-full px-4 py-3 rounded-xl border text-sm outline-none transition-all ${errors.title ? 'border-rose-400 focus:ring-2 focus:ring-rose-300' : 'border-slate-200 focus:ring-2 focus:ring-sky-500 focus:border-sky-500'} bg-white`}
          />
          {errors.title && <p className="text-xs text-rose-500 mt-1">{errors.title}</p>}
        </div>

        {/* Category grid */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Category *</label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {CATEGORIES.map(([key, val]) => (
              <button
                type="button"
                key={key}
                onClick={() => setForm(p => ({ ...p, category: key }))}
                className={`flex items-center gap-2.5 px-3 py-3 rounded-xl border-2 text-sm font-medium transition-all text-left ${
                  form.category === key
                    ? 'border-sky-500 bg-sky-50 text-sky-800'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <i className={`fa-solid ${val.icon} ${form.category === key ? 'text-sky-500' : val.color} flex-shrink-0`} />
                <span className="text-xs leading-tight">{val.label}</span>
              </button>
            ))}
          </div>
          {errors.category && <p className="text-xs text-rose-500 mt-1">{errors.category}</p>}
        </div>

        {/* Priority */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Priority Level</label>
          <div className="flex gap-2">
            {[
              { val: 'low', label: 'Low', icon: 'fa-arrow-down', color: 'text-slate-600', active: 'border-slate-400 bg-slate-50' },
              { val: 'medium', label: 'Medium', icon: 'fa-minus', color: 'text-amber-600', active: 'border-amber-400 bg-amber-50' },
              { val: 'high', label: 'High', icon: 'fa-arrow-up', color: 'text-rose-600', active: 'border-rose-400 bg-rose-50' },
            ].map(p => (
              <button
                type="button"
                key={p.val}
                onClick={() => setForm(prev => ({ ...prev, priority: p.val as Priority }))}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl border-2 text-sm font-medium transition-all ${
                  form.priority === p.val ? p.active + ' ' + p.color : 'border-slate-200 bg-white text-slate-500 hover:border-slate-300'
                }`}
              >
                <i className={`fa-solid ${p.icon} text-xs`} />
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Description *</label>
          <textarea
            value={form.description}
            onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
            placeholder="Provide a detailed description of the issue. Include when it started, how it affects you, and any other relevant details..."
            rows={5}
            className={`w-full px-4 py-3 rounded-xl border text-sm outline-none transition-all resize-none ${errors.description ? 'border-rose-400 focus:ring-2 focus:ring-rose-300' : 'border-slate-200 focus:ring-2 focus:ring-sky-500 focus:border-sky-500'} bg-white`}
          />
          <div className="flex items-center justify-between mt-1">
            {errors.description ? <p className="text-xs text-rose-500">{errors.description}</p> : <span />}
            <p className="text-xs text-slate-400">{form.description.length} chars</p>
          </div>
        </div>

        {/* Info note */}
        <div className="flex gap-3 p-4 bg-amber-50 border border-amber-200 rounded-xl">
          <i className="fa-solid fa-circle-info text-amber-500 mt-0.5 flex-shrink-0" />
          <div className="text-xs text-amber-700">
            <p className="font-medium mb-0.5">Before submitting</p>
            <p>Make sure your complaint is clear and specific. Avoid duplicate complaints for the same issue. Misuse of the system may result in disciplinary action.</p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button type="button" onClick={() => navigate('/student/complaints')} className="flex-1 py-3 rounded-xl border border-slate-200 text-slate-600 text-sm font-medium hover:bg-slate-50">
            Cancel
          </button>
          <button type="submit" disabled={submitting} className="flex-1 py-3 rounded-xl text-white text-sm font-semibold hover:opacity-90 disabled:opacity-60 transition-all" style={{ background: 'linear-gradient(135deg, #0ea5e9, #6366f1)' }}>
            {submitting ? <><i className="fa-solid fa-spinner fa-spin mr-2" />Submitting...</> : <><i className="fa-solid fa-paper-plane mr-2" />Submit Complaint</>}
          </button>
        </div>
      </form>
    </div>
  );
}
