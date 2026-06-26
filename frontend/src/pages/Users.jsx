import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import api from '../api/axios';

/**
 * Users Page — Admin Only
 * Reengineered from: ki_adminpanel/processor.php user management
 */
const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', role: 'user', active: true, password: '' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/users');
      setUsers(data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleEdit = (u) => {
    setEditing(u._id);
    setForm({ name: u.name, email: u.email, role: u.role, active: u.active, password: '' });
    setError('');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = { name: form.name, email: form.email, role: form.role, active: form.active };
      if (form.password) payload.password = form.password;
      await api.put(`/users/${editing}`, payload);
      setEditing(null);
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update user');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this user?')) return;
    try { await api.delete(`/users/${id}`); fetchUsers(); } catch (err) { setError(err.response?.data?.message || 'Failed to delete'); }
  };

  const roleColors = { admin: 'badge-blue', teamlead: 'badge-yellow', user: 'badge-green' };

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar title="User Management" />
        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="flex items-center justify-between fade-in">
            <div>
              <h2 className="text-xl font-bold text-white">Users</h2>
              <p className="text-slate-400 text-sm mt-1">Admin access only — {users.length} users</p>
            </div>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-3 text-red-400 text-sm">{error}</div>
          )}

          <div className="glass-card overflow-hidden fade-in">
            <div className="p-5 border-b border-slate-700/50">
              <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">All Users</h3>
            </div>
            {loading ? (
              <div className="p-8 text-center text-slate-500">Loading...</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="data-table">
                  <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Joined</th><th>Actions</th></tr></thead>
                  <tbody>
                    {users.map((u) => (
                      <>
                        <tr key={u._id}>
                          <td className="font-medium text-white">{u.name}</td>
                          <td className="text-slate-400">{u.email}</td>
                          <td><span className={roleColors[u.role] || 'badge-green'}>{u.role}</span></td>
                          <td><span className={u.active ? 'badge-green' : 'badge-red'}>{u.active ? 'Active' : 'Inactive'}</span></td>
                          <td className="text-slate-400">{new Date(u.createdAt).toLocaleDateString()}</td>
                          <td>
                            <div className="flex gap-2">
                              <button onClick={() => handleEdit(u)} className="text-xs text-slate-400 hover:text-white transition-colors">Edit</button>
                              <button onClick={() => handleDelete(u._id)} className="text-xs text-red-400 hover:text-red-300 transition-colors">Delete</button>
                            </div>
                          </td>
                        </tr>
                        {editing === u._id && (
                          <tr key={`edit-${u._id}`} className="bg-dark-700/80">
                            <td colSpan={6} className="p-5">
                              <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-3 gap-4" id={`user-edit-form-${u._id}`}>
                                <div>
                                  <label className="form-label">Name</label>
                                  <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="form-input" id="user-edit-name" />
                                </div>
                                <div>
                                  <label className="form-label">Email</label>
                                  <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="form-input" id="user-edit-email" />
                                </div>
                                <div>
                                  <label className="form-label">Role</label>
                                  <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="form-input" id="user-edit-role">
                                    <option value="admin">Admin</option>
                                    <option value="teamlead">Team Lead</option>
                                    <option value="user">User</option>
                                  </select>
                                </div>
                                <div>
                                  <label className="form-label">New Password (leave blank to keep)</label>
                                  <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="••••••••" className="form-input" id="user-edit-password" />
                                </div>
                                <div className="flex items-center gap-3 mt-2">
                                  <label className="flex items-center gap-2 cursor-pointer">
                                    <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} className="w-4 h-4 accent-primary-600" />
                                    <span className="text-sm text-slate-300">Active</span>
                                  </label>
                                </div>
                                <div className="flex gap-3 items-end">
                                  <button type="submit" disabled={saving} className="btn-primary" id="user-save-btn">{saving ? 'Saving...' : 'Save'}</button>
                                  <button type="button" onClick={() => setEditing(null)} className="btn-secondary">Cancel</button>
                                </div>
                              </form>
                            </td>
                          </tr>
                        )}
                      </>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Users;
