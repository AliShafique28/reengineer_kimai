import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import api from '../api/axios';

/**
 * Customers Page
 * Reengineered from: core/processor.php 'reload_customers' + 'add_edit_CustomerProjectActivity' → customer
 */
const Customers = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', phone: '', company: '', city: '', country: '' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/customers');
      setCustomers(data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchCustomers(); }, []);

  const resetForm = () => { setForm({ name: '', email: '', phone: '', company: '', city: '', country: '' }); setEditing(null); setError(''); };

  const handleEdit = (c) => {
    setEditing(c._id);
    setForm({ name: c.name, email: c.email || '', phone: c.phone || '', company: c.company || '', city: c.city || '', country: c.country || '' });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (editing) { await api.put(`/customers/${editing}`, form); }
      else { await api.post('/customers', form); }
      setShowForm(false);
      resetForm();
      fetchCustomers();
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || 'Failed to save');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this customer?')) return;
    try { await api.delete(`/customers/${id}`); fetchCustomers(); } catch (err) { console.error(err); }
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar title="Customers" />
        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="flex items-center justify-between fade-in">
            <div>
              <h2 className="text-xl font-bold text-white">Customers</h2>
              <p className="text-slate-400 text-sm mt-1">{customers.length} total customers</p>
            </div>
            <button onClick={() => { setShowForm(true); resetForm(); }} className="btn-primary" id="add-customer-btn">
              + New Customer
            </button>
          </div>

          {showForm && (
            <div className="glass-card p-6 fade-in">
              <h3 className="font-semibold text-white mb-5">{editing ? 'Edit Customer' : 'New Customer'}</h3>
              <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4" id="customer-form">
                <div>
                  <label className="form-label">Name *</label>
                  <input required type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Customer name" className="form-input" id="cust-name" />
                </div>
                <div>
                  <label className="form-label">Company</label>
                  <input type="text" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="Company name" className="form-input" id="cust-company" />
                </div>
                <div>
                  <label className="form-label">Email</label>
                  <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="email@example.com" className="form-input" id="cust-email" />
                </div>
                <div>
                  <label className="form-label">Phone</label>
                  <input type="text" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+1 234 567 890" className="form-input" id="cust-phone" />
                </div>
                <div>
                  <label className="form-label">City</label>
                  <input type="text" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="City" className="form-input" id="cust-city" />
                </div>
                <div>
                  <label className="form-label">Country Code</label>
                  <input type="text" maxLength={2} value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value.toUpperCase() })} placeholder="US" className="form-input" id="cust-country" />
                </div>
                {error && <div className="md:col-span-2 text-red-400 text-sm">{error}</div>}
                <div className="md:col-span-2 flex gap-3">
                  <button type="submit" disabled={saving} className="btn-primary" id="cust-save-btn">{saving ? 'Saving...' : editing ? 'Update' : 'Create'}</button>
                  <button type="button" onClick={() => { setShowForm(false); resetForm(); }} className="btn-secondary">Cancel</button>
                </div>
              </form>
            </div>
          )}

          {/* Table */}
          <div className="glass-card overflow-hidden fade-in">
            <div className="p-5 border-b border-slate-700/50">
              <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">All Customers</h3>
            </div>
            {loading ? (
              <div className="p-8 text-center text-slate-500">Loading...</div>
            ) : customers.length === 0 ? (
              <div className="p-8 text-center text-slate-500">No customers yet</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="data-table">
                  <thead><tr><th>Name</th><th>Company</th><th>Email</th><th>Phone</th><th>City</th><th>Status</th><th>Actions</th></tr></thead>
                  <tbody>
                    {customers.map((c) => (
                      <tr key={c._id}>
                        <td className="font-medium text-white">{c.name}</td>
                        <td className="text-slate-400">{c.company || '—'}</td>
                        <td className="text-slate-400">{c.email || '—'}</td>
                        <td className="text-slate-400">{c.phone || '—'}</td>
                        <td className="text-slate-400">{c.city || '—'}</td>
                        <td><span className={c.active ? 'badge-green' : 'badge-red'}>{c.active ? 'Active' : 'Inactive'}</span></td>
                        <td>
                          <div className="flex gap-2">
                            <button onClick={() => handleEdit(c)} className="text-xs text-slate-400 hover:text-white transition-colors">Edit</button>
                            <button onClick={() => handleDelete(c._id)} className="text-xs text-red-400 hover:text-red-300 transition-colors">Delete</button>
                          </div>
                        </td>
                      </tr>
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

export default Customers;
