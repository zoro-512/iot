import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { User, Shield } from 'lucide-react';

const Topbar = () => {
  const { user } = useAuth();
  
  if (!user) return null;

  return (
    <header className="glass-card shadow-none rounded-none border-t-0 border-x-0 px-6 py-4 flex items-center justify-between z-10 relative">
      <div className="flex items-center gap-2">
        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-glow-emerald"></div>
        <span className="text-xs font-mono text-slate-400">System Live</span>
      </div>

      <div className="flex items-center gap-4">
        <Link to="/profile" className="flex items-center gap-4 group hover:bg-slate-800/50 p-1.5 pr-2 rounded-full transition-colors cursor-pointer border border-transparent hover:border-slate-700/50">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-semibold text-slate-200 group-hover:text-cyan-400 transition-colors">{user.name}</p>
            <div className="flex flex-row items-center justify-end gap-1.5 mt-0.5">
              <Shield className="w-3 h-3 text-cyan-500" />
              <p className="text-xs font-mono text-cyan-400 uppercase tracking-wide">{user.role}</p>
            </div>
          </div>
          <div className="w-12 h-10 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center group-hover:border-cyan-500/50 group-hover:shadow-[0_0_15px_rgba(34,211,238,0.2)] transition-all">
            <User className="w-5 h-5 text-slate-400 group-hover:text-cyan-400 transition-colors" />
          </div>
        </Link>
      </div>
    </header>
  );
};

export default Topbar;
