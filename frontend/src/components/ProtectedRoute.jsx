import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { checkPermission } from '../utils/permissions';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

export const ProtectedRoute = ({ permissionArea }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-slate-800 border-t-cyan-500 rounded-full animate-spin"></div>
          <p className="text-slate-400 font-mono text-sm animate-pulse">Initializing System...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (permissionArea && !checkPermission(user.role, permissionArea)) {
    return <Navigate to="/" replace />;
  }

  // Dashboard Layout Wrappers
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col md:flex-row">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar />
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-transparent p-4 md:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto space-y-6 animate-fade-in relative z-10">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};
