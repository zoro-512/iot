import React, { useState, useEffect } from 'react';
import { Shield, ShieldAlert, ShieldCheck, UserPlus, Power, PowerOff, Trash2 } from 'lucide-react';
import { usersApi } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const AdminPanel = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newUser, setNewUser] = useState({ name: '', email: '', password: '', role: 'viewer' });
  const [creating, setCreating] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchUsers = async () => {
    try {
      const res = await usersApi.getAll();
      if (res.data.success) {
        setUsers(res.data.users);
      }
    } catch (err) {
      showToast('Failed to load users', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleRoleChange = async (id, newRole) => {
    if (id === user.id) {
      showToast("You cannot change your own role", "error");
      return;
    }
    
    try {
      const res = await usersApi.update(id, { role: newRole });
      if (res.data.success) {
        setUsers(users.map(u => u._id === id ? { ...u, role: newRole } : u));
        showToast('Role updated successfully', 'success');
      }
    } catch (err) {
      console.error('Role update error:', err.response?.data || err);
      showToast(err.response?.data?.message || 'Failed to update role', 'error');
    }
  };

  const handleToggleActive = async (id, currentStatus) => {
    if (id === user.id) {
      showToast("You cannot deactivate your own account", "error");
      return;
    }

    try {
      const res = await usersApi.update(id, { isActive: !currentStatus });
      if (res.data.success) {
        setUsers(users.map(u => u._id === id ? { ...u, isActive: !currentStatus } : u));
        showToast(`User ${!currentStatus ? 'activated' : 'deactivated'} successfully`, 'success');
        
        // If user was just deactivated, trigger the delete confirmation modal
        if (currentStatus === true) {
          const userObj = users.find(u => u._id === id);
          if (userObj) setUserToDelete(userObj);
        }
      }
    } catch (err) {
      console.error('Status update error:', err.response?.data || err);
      showToast(err.response?.data?.message || 'Failed to update account status', 'error');
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await usersApi.create(newUser);
      if (res.data.success) {
        showToast('User created successfully', 'success');
        setUsers([res.data.user, ...users]);
        setShowAddModal(false);
        setNewUser({ name: '', email: '', password: '', role: 'viewer' });
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to create user', 'error');
    } finally {
      setCreating(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!userToDelete) return;
    setDeleting(true);
    try {
      const res = await usersApi.delete(userToDelete._id);
      if (res.data.success) {
        setUsers(users.filter(u => u._id !== userToDelete._id));
        showToast('User permanently deleted', 'success');
        setUserToDelete(null);
      }
    } catch (err) {
      console.error('Delete error:', err.response?.data || err);
      showToast(err.response?.data?.message || 'Failed to delete user', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const getRoleIcon = (role) => {
    switch(role) {
      case 'admin': return <ShieldCheck className="w-4 h-4 text-purple-400" />;
      case 'operator': return <Shield className="w-4 h-4 text-blue-400" />;
      default: return <ShieldAlert className="w-4 h-4 text-slate-400" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Admin/User Control Panel</h1>
          <p className="text-slate-400 text-sm mt-1">Manage platform access and permissions</p>
        </div>
        <button 
          onClick={() => setShowAddModal(true)}
          className="btn-primary flex items-center gap-2 py-2 px-4 shadow-none"
        >
          <UserPlus className="w-4 h-4" />
          Add User
        </button>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-400">
            <thead className="bg-slate-900 border-b border-slate-800 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-6 py-4 font-medium">User</th>
                <th className="px-6 py-4 font-medium">Email</th>
                <th className="px-6 py-4 font-medium">System Role</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="4" className="px-6 py-8 text-center text-slate-500">
                    Loading users...
                  </td>
                </tr>
              ) : users.map((u) => (
                <tr key={u._id} className="border-b border-slate-800/50 hover:bg-white/[0.02]">
                  <td className="px-6 py-4">
                    <div className="font-medium text-slate-200">{u.name}</div>
                    {u._id === user.id && <span className="text-[10px] text-cyan-500 font-mono">Current User</span>}
                  </td>
                  <td className="px-6 py-4">{u.email}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                       {getRoleIcon(u.role)}
                       <span className={`badge-${u.role}`}>{u.role}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-md text-xs font-medium border ${
                      u.isActive 
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                        : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                    }`}>
                      {u.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right flex items-center justify-end gap-3">
                    <select
                      disabled={u._id === user.id}
                      value={u.role}
                      onChange={(e) => handleRoleChange(u._id, e.target.value)}
                      className="bg-slate-800 border border-slate-700 text-slate-200 text-xs rounded focus:ring-cyan-500 focus:border-cyan-500 p-1.5 disabled:opacity-50"
                    >
                      <option value="viewer">Viewer</option>
                      <option value="operator">Operator</option>
                      <option value="admin">Admin</option>
                    </select>

                    <button
                      disabled={u._id === user.id}
                      onClick={() => handleToggleActive(u._id, u.isActive)}
                      className="p-1.5 rounded bg-slate-800 border border-slate-700 hover:bg-slate-700 transition-colors disabled:opacity-50"
                      title={u.isActive ? "Deactivate User" : "Activate User"}
                    >
                      {u.isActive ? (
                        <PowerOff className="w-4 h-4 text-rose-400" />
                      ) : (
                        <Power className="w-4 h-4 text-emerald-400" />
                      )}
                    </button>
                    {!u.isActive && (
                      <button
                        disabled={u._id === user.id}
                        onClick={() => setUserToDelete(u)}
                        className="p-1.5 rounded bg-slate-800 border border-slate-700 hover:bg-rose-500/20 hover:border-rose-500/50 transition-colors disabled:opacity-50 group"
                        title="Delete User"
                      >
                        <Trash2 className="w-4 h-4 text-slate-500 group-hover:text-rose-400" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add User Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="glass-card w-full max-w-md p-6 relative animate-slide-up">
            <h2 className="text-xl font-bold text-slate-100 mb-6">Add New User</h2>
            
            <form onSubmit={handleCreateUser} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  className="input-field"
                  value={newUser.name}
                  onChange={e => setNewUser({...newUser, name: e.target.value})}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Email</label>
                <input
                  type="email"
                  required
                  className="input-field"
                  value={newUser.email}
                  onChange={e => setNewUser({...newUser, email: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Password</label>
                <input
                  type="text"
                  required
                  minLength={6}
                  className="input-field"
                  value={newUser.password}
                  onChange={e => setNewUser({...newUser, password: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Role</label>
                <select
                  className="input-field"
                  value={newUser.role}
                  onChange={e => setNewUser({...newUser, role: e.target.value})}
                >
                  <option value="viewer">Viewer</option>
                  <option value="operator">Operator</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              <div className="flex gap-3 mt-6">
                <button 
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn-primary flex-1"
                  disabled={creating}
                >
                  {creating ? 'Creating...' : 'Create User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete User Confirmation Modal */}
      {userToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="glass-card w-full max-w-md p-6 relative animate-slide-up border border-rose-500/30">
            <h2 className="text-xl font-bold text-slate-100 mb-4 flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-rose-500" />
              Delete User Account?
            </h2>
            <p className="text-slate-300 text-sm mb-6">
              You have deactivated <strong className="text-white">{userToDelete.name}</strong>. Would you like to permanently delete their account? <br/><br/>
              <span className="text-rose-400 font-medium">This action cannot be undone.</span>
            </p>
            <div className="flex gap-3 mt-6">
              <button 
                type="button"
                onClick={() => setUserToDelete(null)}
                className="btn-secondary flex-1"
                disabled={deleting}
              >
                Keep Deactivated
              </button>
              <button 
                type="button" 
                onClick={handleConfirmDelete}
                className="bg-rose-500 hover:bg-rose-600 text-white py-2 px-4 rounded-lg font-medium transition-colors border border-rose-400 flex-1 flex justify-center items-center shadow-lg shadow-rose-500/20"
                disabled={deleting}
              >
                {deleting ? 'Deleting...' : 'Delete Permanently'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;
