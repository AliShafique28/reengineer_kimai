import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import api from '../api/axios';

/**
 * Projects Page
 * Reengineered from: core/processor.php 'reload_projects' + 'add_edit_CustomerProjectActivity' → project
 */
const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', customer: '', budget: '', status: 'active' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const [projRes, custRes] = await Promise.all([api.get('/projects'), api.get('/customers')]);
      setProjects(projRes.data);
      setCustomers(custRes.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchProjects(); }, []);

  const resetForm = () => { setForm({ name: '', description: '', customer: '', budget: '', status: 'active' }); setEditing(null); setError(''); };

  const handleEdit = (p) => {
    setEditing(p._id);
    setForm({ name: p.name, description: p.description || '', customer: p.customer?._id || '', budget: p.budget || '', status: p.status });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (editing) {
        await api.put(`/projects/${editing}`, form);
      } else {
        await api.post('/projects', form);
      }
      setShowForm(false);
      resetForm();
      fetchProjects();
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || 'Failed to save');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this project?')) return;
    try { await api.delete(`/projects/${id}`); fetchProjects(); } catch (err) { console.error(err); }
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar title="Projects" />
        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Toolbar */}
          <div className="flex items-center justify-between fade-in">
            <div>
              <h2 className="text-xl font-bold text-white">Projects</h2>
              <p className="text-slate-400 text-sm mt-1">{projects.length} total projects</p>
            </div>
            <button onClick={() => { setShowForm(true); resetForm(); }} className="btn-primary" id="add-project-btn">
              + New Project
            </button>
          </div>

          {/* Form */}
          {showForm && (
            <div className="glass-card p-6 fade-in">
              <h3 className="font-semibold text-white mb-5">{editing ? 'Edit Project' : 'New Project'}</h3>
              <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4" id="project-form">
                <div>
                  <label className="form-label">Project Name *</label>
                  <input required type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Project name" className="form-input" id="project-name" />
                </div>
                <div>
                  <label className="form-label">Customer *</label>
                  <select required value={form.customer} onChange={(e) => setForm({ ...form, customer: e.target.value })} className="form-input" id="project-customer">
                    <option value="">Select customer...</option>
                    {customers.map((c) => <option key={c._id} value={c._id}>{c.name} {c.company ? `(${c.company})` : ''}</option>)}
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="form-label">Description</label>
                  <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} placeholder="Project description" className="form-input resize-none" id="project-desc" />
                </div>
                <div>
                  <label className="form-label">Budget (hours)</label>
                  <input type="number" min="0" value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })} placeholder="0" className="form-input" id="project-budget" />
                </div>
                <div>
                  <label className="form-label">Status</label>
                  <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="form-input" id="project-status">
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
                {error && <div className="md:col-span-2 text-red-400 text-sm">{error}</div>}
                <div className="md:col-span-2 flex gap-3">
                  <button type="submit" disabled={saving} className="btn-primary" id="project-save-btn">{saving ? 'Saving...' : editing ? 'Update' : 'Create'}</button>
                  <button type="button" onClick={() => { setShowForm(false); resetForm(); }} className="btn-secondary">Cancel</button>
                </div>
              </form>
            </div>
          )}

          {/* Grid */}
          {loading ? (
            <div className="text-center text-slate-500 py-12">Loading...</div>
          ) : projects.length === 0 ? (
            <div className="glass-card p-12 text-center text-slate-500">No projects yet — create one!</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 fade-in">
              {projects.map((p) => (
                <div key={p._id} className="glass-card p-5 hover:border-primary-500/30 transition-all">
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-10 h-10 bg-primary-600/20 rounded-xl flex items-center justify-center text-primary-400 font-bold text-lg flex-shrink-0">
                      {p.name[0].toUpperCase()}
                    </div>
                    <span className={p.status === 'active' ? 'badge-green' : 'badge-red'}>{p.status}</span>
                  </div>
                  <h3 className="font-semibold text-white mb-1">{p.name}</h3>
                  <p className="text-sm text-slate-400 mb-2">{p.customer?.name || 'No customer'}</p>
                  {p.description && <p className="text-xs text-slate-500 mb-3 line-clamp-2">{p.description}</p>}
                  {p.budget > 0 && (
                    <div className="flex items-center gap-2 text-xs text-slate-400 mb-3">
                      <span>⏱️</span> Budget: {p.budget}h
                    </div>
                  )}
                  <div className="flex gap-2 pt-3 border-t border-slate-700/50">
                    <button onClick={() => handleEdit(p)} className="text-xs text-slate-400 hover:text-white transition-colors">Edit</button>
                    <button onClick={() => handleDelete(p._id)} className="text-xs text-red-400 hover:text-red-300 transition-colors">Delete</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Projects;
