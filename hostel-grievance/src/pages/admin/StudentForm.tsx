import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { db } from '../../data/mockData';
import { Student } from '../../types';
import { generateId } from '../../utils/helpers';
import { toast } from 'react-toastify';

const BLOCKS = ['Block A', 'Block B', 'Block C', 'Block D'];
const COURSES = ['B.Tech Computer Science', 'B.Tech Electronics', 'B.Tech Mechanical', 'B.Tech Civil', 'MCA', 'MBA', 'B.Sc Mathematics', 'B.Sc Physics'];

export default function StudentForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;

  const [form, setForm] = useState({
    name: '', email: '', phone: '', roomNumber: '', hostelBlock: 'Block A',
    course: 'B.Tech Computer Science', year: 1, rollNumber: '', joinDate: '', status: 'active' as 'active' | 'inactive', password: 'student123',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isEdit && id) {
      const student = db.getStudent(id);
      if (student) {
        setForm({ name: student.name, email: student.email, phone: student.phone, roomNumber: student.roomNumber, hostelBlock: student.hostelBlock, course: student.course, year: student.year, rollNumber: student.rollNumber, joinDate: student.joinDate, status: student.status, password: student.password });
      }
    }
  }, [id]);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) e.email = 'Valid email required';
    if (!form.phone.trim()) e.phone = 'Phone is required';
    if (!form.roomNumber.trim()) e.roomNumber = 'Room number is required';
    if (!form.rollNumber.trim()) e.rollNumber = 'Roll number is required';
    if (!form.joinDate) e.joinDate = 'Join date is required';
    if (!form.password || form.password.length < 6) e.password = 'Password must be at least 6 chars';
    return e;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});

    if (isEdit && id) {
      db.updateStudent(id, form);
      toast.success('Student updated successfully');
    } else {
      const newStudent: Student = { id: generateId(), ...form };
      db.addStudent(newStudent);
      toast.success('Student added successfully');
    }
    navigate('/admin/students');
  };

  const Field = ({ label, name, type = 'text', placeholder = '', children }: any) => (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-1.5">{label}</label>
      {children || (
        <input
          type={type}
          value={(form as any)[name]}
          onChange={e => setForm(p => ({ ...p, [name]: e.target.value }))}
          placeholder={placeholder}
          className={`w-full px-4 py-2.5 rounded-xl border text-sm outline-none transition-all ${errors[name] ? 'border-rose-400 focus:ring-2 focus:ring-rose-300' : 'border-slate-200 focus:ring-2 focus:ring-sky-500 focus:border-sky-500'} bg-white`}
        />
      )}
      {errors[name] && <p className="text-xs text-rose-500 mt-1">{errors[name]}</p>}
    </div>
  );

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="animate-fade-in-up">
        <button onClick={() => navigate('/admin/students')} className="flex items-center gap-2 text-slate-500 hover:text-slate-800 text-sm mb-4 transition-colors">
          <i className="fa-solid fa-arrow-left" /> Back to Students
        </button>
        <h1 className="text-2xl font-bold text-slate-900" style={{ fontFamily: 'var(--font-display)' }}>
          {isEdit ? 'Edit Student' : 'Add New Student'}
        </h1>
        <p className="text-slate-500 text-sm mt-1">{isEdit ? 'Update student information' : 'Register a new hostel student'}</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 animate-fade-in-up delay-100">
        {/* Personal Info */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide mb-5">Personal Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Full Name *" name="name" placeholder="Arjun Sharma" />
            <Field label="Email Address *" name="email" type="email" placeholder="arjun@hostel.edu" />
            <Field label="Phone Number *" name="phone" placeholder="+91 98765 43210" />
            <Field label="Roll Number *" name="rollNumber" placeholder="CS2022001" />
          </div>
        </div>

        {/* Academic Info */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide mb-5">Academic Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Course *" name="course">
              <select
                value={form.course}
                onChange={e => setForm(p => ({ ...p, course: e.target.value }))}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 bg-white"
              >
                {COURSES.map(c => <option key={c}>{c}</option>)}
              </select>
            </Field>
            <Field label="Year *" name="year">
              <select
                value={form.year}
                onChange={e => setForm(p => ({ ...p, year: Number(e.target.value) }))}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 bg-white"
              >
                {[1, 2, 3, 4].map(y => <option key={y} value={y}>Year {y}</option>)}
              </select>
            </Field>
            <Field label="Join Date *" name="joinDate" type="date" />
            <Field label="Status" name="status">
              <select
                value={form.status}
                onChange={e => setForm(p => ({ ...p, status: e.target.value as 'active' | 'inactive' }))}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 bg-white"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </Field>
          </div>
        </div>

        {/* Hostel Info */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide mb-5">Hostel Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Hostel Block *" name="hostelBlock">
              <select
                value={form.hostelBlock}
                onChange={e => setForm(p => ({ ...p, hostelBlock: e.target.value }))}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 bg-white"
              >
                {BLOCKS.map(b => <option key={b}>{b}</option>)}
              </select>
            </Field>
            <Field label="Room Number *" name="roomNumber" placeholder="A-201" />
          </div>
        </div>

        {/* Login */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide mb-5">Login Credentials</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Password *" name="password" type="password" placeholder="Min 6 characters" />
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 justify-end">
          <button type="button" onClick={() => navigate('/admin/students')} className="px-6 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-medium hover:bg-slate-50 transition-all">
            Cancel
          </button>
          <button type="submit" className="px-8 py-2.5 rounded-xl text-white text-sm font-semibold shadow-lg hover:opacity-90 transition-all" style={{ background: 'linear-gradient(135deg, #0ea5e9, #6366f1)' }}>
            {isEdit ? 'Update Student' : 'Add Student'}
          </button>
        </div>
      </form>
    </div>
  );
}
