import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getInitials, getAvatarColor } from '../../utils/helpers';

const navItems = [
  { to: '/admin/dashboard', icon: 'fa-gauge-high', label: 'Dashboard' },
  { to: '/admin/students', icon: 'fa-users', label: 'Students' },
  { to: '/admin/complaints', icon: 'fa-flag', label: 'Complaints' },
  { to: '/admin/reports', icon: 'fa-chart-bar', label: 'Reports' },
  { to: '/admin/settings', icon: 'fa-gear', label: 'Settings' },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className={`flex items-center gap-3 px-5 py-5 border-b border-slate-700/50 ${collapsed ? 'justify-center px-3' : ''}`}>
        <div className="w-9 h-9 rounded-xl flex-shrink-0 flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #38bdf8, #818cf8)' }}>
          <i className="fa-solid fa-building-columns text-white text-sm" />
        </div>
        {!collapsed && (
          <div>
            <div className="text-white font-bold text-sm" style={{ fontFamily: 'var(--font-display)' }}>HostelCare</div>
            <div className="text-slate-400 text-xs">Admin Panel</div>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto scrollbar-thin">
        {navItems.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group ${
                isActive
                  ? 'bg-sky-500 text-white shadow-lg shadow-sky-500/25'
                  : 'text-slate-400 hover:bg-slate-700/50 hover:text-white'
              } ${collapsed ? 'justify-center' : ''}`
            }
            title={collapsed ? item.label : ''}
          >
            <i className={`fa-solid ${item.icon} text-base flex-shrink-0`} />
            {!collapsed && <span>{item.label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* User */}
      <div className={`p-3 border-t border-slate-700/50`}>
        <div className={`flex items-center gap-3 p-2 rounded-xl hover:bg-slate-700/40 cursor-pointer group ${collapsed ? 'justify-center' : ''}`}>
          <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-white text-xs font-bold ${getAvatarColor(user?.id || 'a')}`}>
            {getInitials(user?.name || 'Admin')}
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <div className="text-white text-xs font-semibold truncate">{user?.name}</div>
              <div className="text-slate-400 text-xs truncate">{user?.email}</div>
            </div>
          )}
          {!collapsed && (
            <button onClick={handleLogout} title="Logout" className="text-slate-500 hover:text-rose-400 transition-colors">
              <i className="fa-solid fa-right-from-bracket text-sm" />
            </button>
          )}
        </div>
        {collapsed && (
          <button onClick={handleLogout} className="w-full flex justify-center mt-2 text-slate-500 hover:text-rose-400 transition-colors p-2">
            <i className="fa-solid fa-right-from-bracket text-sm" />
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={() => setMobileOpen(false)} />
      )}

      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col flex-shrink-0 transition-all duration-300 ${collapsed ? 'w-16' : 'w-60'}`}
        style={{ background: '#0f172a' }}
      >
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar */}
      <aside
        className={`fixed lg:hidden z-40 top-0 left-0 h-full w-64 flex flex-col transition-transform duration-300 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}
        style={{ background: '#0f172a' }}
      >
        <SidebarContent />
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Topbar */}
        <header className="h-16 flex-shrink-0 flex items-center justify-between px-6 bg-white border-b border-slate-200 shadow-sm">
          <div className="flex items-center gap-3">
            <button onClick={() => { setCollapsed(!collapsed); setMobileOpen(!mobileOpen); }} className="text-slate-500 hover:text-slate-800 transition-colors">
              <i className="fa-solid fa-bars text-lg" />
            </button>
          </div>
          <div className="flex items-center gap-4">
            <button className="relative text-slate-500 hover:text-slate-800">
              <i className="fa-solid fa-bell text-lg" />
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 rounded-full text-white text-xs flex items-center justify-center">3</span>
            </button>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold ${getAvatarColor(user?.id || 'a')}`}>
              {getInitials(user?.name || 'A')}
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto scrollbar-thin">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
