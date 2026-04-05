import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Activity, Users, LogOut, Radio } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { checkPermission } from '../utils/permissions';

const Sidebar = () => {
  const { user, logout } = useAuth();

  const links = [
    { to: '/', icon: LayoutDashboard, label: 'Dashboard', perm: 'VIEW_DASHBOARD' },
    { to: '/history', icon: Activity, label: 'History & Analytics', perm: 'VIEW_HISTORY' },
    { to: '/admin', icon: Users, label: 'Admin Panel', perm: 'MANAGE_USERS' }
  ];

  return (
    <div className="w-full md:w-64 glass-card md:rounded-none border-t-0 border-b-0 md:border-l-0 flex flex-col z-20">
      <div className="p-6 flex items-center gap-3 border-b border-white/[0.06]">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center shadow-glow-cyan">
          <Radio className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="font-bold text-lg tracking-tight leading-none text-slate-100">Anedya IoT</h1>
          <p className="text-[10px] text-cyan-400 font-mono mt-1 font-medium tracking-wider uppercase">Cloud Dashboard</p>
        </div>
      </div>

      <div className="flex-1 px-4 py-6 space-y-2">
        {links.map((link) => {
          if (!checkPermission(user?.role, link.perm)) return null;
          const Icon = link.icon;
          return (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) => 
                isActive ? 'sidebar-item-active' : 'sidebar-item'
              }
            >
              <Icon className="w-5 h-5" />
              {link.label}
            </NavLink>
          );
        })}
      </div>

      <div className="p-4 border-t border-white/[0.06]">
        <button 
          onClick={logout}
          className="sidebar-item w-full text-rose-400 hover:text-rose-300 hover:bg-rose-500/10"
        >
          <LogOut className="w-5 h-5" />
          Logout
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
