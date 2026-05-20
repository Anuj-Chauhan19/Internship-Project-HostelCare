import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [activeRole, setActiveRole] = useState<'admin' | 'student'>('student');
  const { login } = useAuth();
  const navigate = useNavigate();

  const fillDemo = (role: 'admin' | 'student') => {
    setActiveRole(role);
    if (role === 'admin') {
      setEmail('admin@hostel.edu');
      setPassword('admin123');
    } else {
      setEmail('student@hostel.edu');
      setPassword('student123');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const ok = await login(email, password);
    setLoading(false);
    if (ok) {
      toast.success('Login successful!');
      // check role from email
      if (email === 'admin@hostel.edu') {
        navigate('/admin/dashboard');
      } else {
        navigate('/student/home');
      }
    } else {
      toast.error('Invalid email or password');
    }
  };

  return (
    <div className="min-h-screen flex" style={{ fontFamily: 'var(--font-body)' }}>
      {/* Left Panel */}
      <div className="hidden lg:flex w-1/2 relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 50%, #0c4a6e 100%)' }}>
        {/* Decorative circles */}
        <div className="absolute -top-20 -left-20 w-96 h-96 rounded-full opacity-10" style={{ background: 'radial-gradient(circle, #38bdf8, transparent)' }} />
        <div className="absolute bottom-0 right-0 w-80 h-80 rounded-full opacity-10" style={{ background: 'radial-gradient(circle, #818cf8, transparent)' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full opacity-5 border-2 border-white" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full opacity-5 border border-white" />

        <div className="relative z-10 flex flex-col justify-center px-16 text-white">
          {/* Logo */}
          <div className="flex items-center gap-3 mb-16">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #38bdf8, #818cf8)' }}>
              <i className="fa-solid fa-building-columns text-white text-xl" />
            </div>
            <div>
              <div className="text-xl font-bold" style={{ fontFamily: 'var(--font-display)' }}>HostelCare</div>
              <div className="text-xs text-blue-300">Grievance Management</div>
            </div>
          </div>

          <h1 className="text-5xl font-bold mb-6 leading-tight" style={{ fontFamily: 'var(--font-display)' }}>
            Your voice,<br />
            <span style={{ color: '#38bdf8' }}>heard & resolved.</span>
          </h1>
          <p className="text-blue-200 text-lg leading-relaxed mb-12">
            A transparent platform for hostel students to raise concerns and for administrators to resolve them efficiently.
          </p>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-6">
            {[
              { num: '98%', label: 'Resolution Rate' },
              { num: '24h', label: 'Avg Response' },
              { num: '500+', label: 'Issues Resolved' },
            ].map(s => (
              <div key={s.label} className="text-center p-4 rounded-2xl" style={{ background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(10px)' }}>
                <div className="text-2xl font-bold text-white" style={{ fontFamily: 'var(--font-display)' }}>{s.num}</div>
                <div className="text-xs text-blue-300 mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex items-center justify-center bg-slate-50 p-8">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="flex lg:hidden items-center gap-3 mb-10 justify-center">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #0ea5e9, #818cf8)' }}>
              <i className="fa-solid fa-building-columns text-white" />
            </div>
            <span className="text-xl font-bold text-slate-800" style={{ fontFamily: 'var(--font-display)' }}>HostelCare</span>
          </div>

          <div className="animate-fade-in-up">
            <h2 className="text-3xl font-bold text-slate-900 mb-1" style={{ fontFamily: 'var(--font-display)' }}>Welcome back</h2>
            <p className="text-slate-500 mb-8">Sign in to access your dashboard</p>

            {/* Quick fill buttons */}
            <div className="flex gap-3 mb-8">
              <button
                onClick={() => fillDemo('student')}
                className={`flex-1 py-2.5 px-4 rounded-xl text-sm font-medium border-2 transition-all ${activeRole === 'student' ? 'border-sky-500 bg-sky-50 text-sky-700' : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'}`}
              >
                <i className="fa-solid fa-user-graduate mr-2" />
                Student Demo
              </button>
              <button
                onClick={() => fillDemo('admin')}
                className={`flex-1 py-2.5 px-4 rounded-xl text-sm font-medium border-2 transition-all ${activeRole === 'admin' ? 'border-violet-500 bg-violet-50 text-violet-700' : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'}`}
              >
                <i className="fa-solid fa-user-shield mr-2" />
                Admin Demo
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Email address</label>
                <div className="relative">
                  <i className="fa-solid fa-envelope absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm" />
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="you@hostel.edu"
                    required
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-800 placeholder-slate-400 outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-all text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Password</label>
                <div className="relative">
                  <i className="fa-solid fa-lock absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm" />
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    className="w-full pl-10 pr-11 py-3 rounded-xl border border-slate-200 bg-white text-slate-800 placeholder-slate-400 outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-all text-sm"
                  />
                  <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                    <i className={`fa-solid ${showPass ? 'fa-eye-slash' : 'fa-eye'} text-sm`} />
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-xl font-semibold text-white transition-all disabled:opacity-60 mt-2"
                style={{ background: 'linear-gradient(135deg, #0ea5e9, #6366f1)', fontFamily: 'var(--font-display)' }}
              >
                {loading ? <><i className="fa-solid fa-spinner fa-spin mr-2" />Signing in...</> : <>Sign In <i className="fa-solid fa-arrow-right ml-2" /></>}
              </button>
            </form>

            {/* <div className="mt-8 p-4 rounded-xl bg-slate-100 border border-slate-200">
              <p className="text-xs font-medium text-slate-500 mb-2">Demo credentials:</p>
              <p className="text-xs text-slate-600"><span className="font-medium">Admin:</span> admin@hostel.edu / admin123</p>
              <p className="text-xs text-slate-600 mt-1"><span className="font-medium">Student:</span> student@hostel.edu / student123</p>
            </div> */}
          </div>
        </div>
      </div>
    </div>
  );
}
