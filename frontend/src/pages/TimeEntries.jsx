import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import Timer from '../components/Timer';
import api from '../api/axios';
import useAuthStore from '../store/authStore';

const formatMinutes = (mins) => {
  if (!mins) return '0m';
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
};

/**
 * TimeEntries Page
 * Reengineered from: ki_timesheets extension (reload_timeSheet, add_edit_timeSheetEntry, quickdelete)
 */
const TimeEntries = () => {
  const { user } = useAuthStore();
  const [entries, setEntries] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ project: '', task: '', description: '', startTime: '', endTime: '', date: new Date().toISOString().split('T')[0] });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [filterFrom, setFilterFrom] = useState('');
  const [filterTo, setFilterTo] = useState('');

  const fetchEntries = async () => {
    setLoading(true);
    try {
      let url = '/time-entries';
      const params = new URLSearchParams();
      if (filterFrom) params.set('from', filterFrom);
      if (filterTo) params.set('to', filterTo);
      if (params.toString()) url += '?' + params.toString();
      const { data } = await api.get(url);
      setEntries(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    api.get('/projects').then(({ data }) => setProjects(data));
    fetchEntries();
  }, []);

  const resetForm = () => {
    setForm({ project: '', task: '', description: '', startTime: '', endTime: '', date: new Date().toISOString().split('T')[0] });
    setEditing(null);
    setError('');
  };

  const handleEdit = (entry) => {
    setEditing(entry._id);
    setForm({
      project: entry.project?._id || '',
      task: entry.task || '',
      description: entry.description || '',
      startTime: entry.startTime ? new Date(entry.startTime).toTimeString().slice(0, 5) : '',
      endTime: entry.endTime ? new Date(entry.endTime).toTimeString().slice(0, 5) : '',
      date: new Date(entry.date).toISOString().split('T')[0],
    });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const dateStr = form.date;
      const startISO = form.startTime ? new Date(`${dateStr}T${form.startTime}`).toISOString() : null;
      const endISO = form.endTime ? new Date(`${dateStr}T${form.endTime}`).toISOString() : null;
      const payload = { project: form.project, task: form.task, description: form.description, date: dateStr, startTime: startISO, endTime: endISO };

      if (editing) {
        await api.put(`/time-entries/${editing}`, payload);
      } else {
        await api.post('/time-entries', payload);
      }
      setShowForm(false);
      resetForm();
      fetchEntries();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save entry');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this time entry?')) return;
    try {
      await api.delete(`/time-entries/${id}`);
      fetchEntries();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar title="Time Entries" />
        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            {/* Timer */}
            <div className="fade-in">
              <Timer projects={projects} onTimerStop={fetchEntries} />
            </div>

            {/* Entries list */}
            <div className="xl:col-span-2 space-y-4 fade-in">
              {/* Toolbar */}
              <div className="glass-card p-4 flex flex-wrap gap-3 items-center justify-between">
                <div className="flex gap-3 flex-wrap">
                  <input type="date" value={filterFrom} onChange={(e) => setFilterFrom(e.target.value)}
                    className="form-input w-auto" id="filter-from" />
                  <input type="date" value={filterTo} onChange={(e) => setFilterTo(e.target.value)}
                    className="form-input w-auto" id="filter-to" />
                  <button onClick={fetchEntries} className="btn-secondary">Filter</button>
                </div>
                <button onClick={() => { setShowForm(true); resetForm(); }} className="btn-primary" id="add-entry-btn">
                  + Add Entry
                </button>
              </div>

              {/* Form */}
              {showForm && (
                <div className="glass-card p-5 fade-in">
                  <h3 className="font-semibold text-white mb-4">{editing ? 'Edit Entry' : 'Add Manual Entry'}</h3>
                  <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4" id="time-entry-form">
                    <div>
                      <label className="form-label">Project *</label>
                      <select required value={form.project} onChange={(e) => setForm({ ...form, project: e.target.value })} className="form-input" id="entry-project">
                        <option value="">Select project...</option>
                        {projects.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="form-label">Date *</label>
                      <input type="date" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="form-input" id="entry-date" />
                    </div>
                    <div>
                      <label className="form-label">Start Time *</label>
                      <input type="time" required value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} className="form-input" id="entry-start" />
                    </div>
                    <div>
                      <label className="form-label">End Time</label>
                      <input type="time" value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} className="form-input" id="entry-end" />
                    </div>
                    <div>
                      <label className="form-label">Task</label>
                      <input type="text" placeholder="Task name" value={form.task} onChange={(e) => setForm({ ...form, task: e.target.value })} className="form-input" id="entry-task" />
                    </div>
                    <div>
                      <label className="form-label">Description</label>
                      <input type="text" placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="form-input" id="entry-desc" />
                    </div>
                    {error && <div className="md:col-span-2 text-red-400 text-sm">{error}</div>}
                    <div className="md:col-span-2 flex gap-3">
                      <button type="submit" disabled={saving} className="btn-primary" id="entry-save-btn">
                        {saving ? 'Saving...' : editing ? 'Update' : 'Save Entry'}
                      </button>
                      <button type="button" onClick={() => { setShowForm(false); resetForm(); }} className="btn-secondary">Cancel</button>
                    </div>
                  </form>
                </div>
              )}

              {/* Table */}
              <div className="glass-card overflow-hidden">
                <div className="p-5 border-b border-slate-700/50 flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Entries</h3>
                  <span className="text-xs text-slate-500">{entries.length} records</span>
                </div>
                {loading ? (
                  <div className="p-8 text-center text-slate-500">Loading...</div>
                ) : entries.length === 0 ? (
                  <div className="p-8 text-center text-slate-500">No entries found</div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="data-table">
                      <thead><tr><th>Date</th><th>Project</th><th>Task</th><th>Duration</th><th>Status</th><th>Actions</th></tr></thead>
                      <tbody>
                        {entries.map((e) => (
                          <tr key={e._id}>
                            <td className="text-slate-400 whitespace-nowrap">{new Date(e.date).toLocaleDateString()}</td>
                            <td className="font-medium text-white">{e.project?.name || '—'}</td>
                            <td className="text-slate-400">{e.task || e.description || '—'}</td>
                            <td>
                              {e.endTime ? <span className="font-mono text-emerald-400">{formatMinutes(e.duration)}</span> : <span className="badge-blue">Running</span>}
                            </td>
                            <td>{e.endTime ? <span className="badge-green">Done</span> : <span className="badge-blue">Active</span>}</td>
                            <td>
                              <div className="flex gap-2">
                                <button onClick={() => handleEdit(e)} className="text-xs text-slate-400 hover:text-white transition-colors">Edit</button>
                                <button onClick={() => handleDelete(e._id)} className="text-xs text-red-400 hover:text-red-300 transition-colors">Delete</button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default TimeEntries;
