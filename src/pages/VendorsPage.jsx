import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { vendorApi } from '../api/client';
import { Plus, Pencil, Trash2, Users, X } from 'lucide-react';

export default function VendorsPage() {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // null | { vendor?: object }
  const { hasRole } = useAuth();

  const load = useCallback(async () => {
    try { const { data } = await vendorApi.list(); setVendors(data); }
    catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async (v) => {
    if (!confirm(`Delete vendor "${v.name}"?`)) return;
    try { await vendorApi.delete(v.id); load(); }
    catch (err) { alert(err.response?.data?.detail || 'Delete failed'); }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div><h1 className="page-title">Vendors</h1><p className="page-subtitle">{vendors.length} vendor{vendors.length !== 1 ? 's' : ''}</p></div>
        {hasRole('ADMIN') && <button className="btn btn-primary" onClick={() => setModal({})}><Plus size={16} /> Add Vendor</button>}
      </div>
      <div className="card">
        {loading ? <div className="page-loading"><span className="spinner" /></div> : vendors.length === 0 ? (
          <div className="empty-state"><Users size={40} /><p>No vendors yet</p></div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>City</th><th>State</th>{hasRole('ADMIN') && <th style={{ width: 100 }}>Actions</th>}</tr></thead>
              <tbody>
                {vendors.map((v) => (
                  <tr key={v.id}>
                    <td style={{ fontWeight: 500 }}>{v.name}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{v.email || '—'}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{v.phone || '—'}</td>
                    <td>{v.city || '—'}</td>
                    <td>{v.state || '—'}</td>
                    {hasRole('ADMIN') && (
                      <td><div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-ghost" style={{ padding: 6 }} onClick={() => setModal({ vendor: v })}><Pencil size={14} /></button>
                        <button className="btn btn-ghost" style={{ padding: 6, color: 'var(--accent-red)' }} onClick={() => handleDelete(v)}><Trash2 size={14} /></button>
                      </div></td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {modal && <VendorModal vendor={modal.vendor} onClose={() => setModal(null)} onDone={() => { setModal(null); load(); }} />}
    </div>
  );
}

function VendorModal({ vendor, onClose, onDone }) {
  const [form, setForm] = useState({ name: vendor?.name || '', email: vendor?.email || '', phone: vendor?.phone || '', address: vendor?.address || '', city: vendor?.city || '', state: vendor?.state || '', zip_code: vendor?.zip_code || '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true); setError('');
    try { vendor ? await vendorApi.update(vendor.id, form) : await vendorApi.create(form); onDone(); }
    catch (err) { setError(err.response?.data?.detail || 'Save failed'); }
    finally { setLoading(false); }
  };
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h2 className="modal-title" style={{ margin: 0 }}>{vendor ? 'Edit Vendor' : 'Add Vendor'}</h2>
          <button className="btn btn-ghost" onClick={onClose} style={{ padding: 6 }}><X size={18} /></button>
        </div>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group"><label className="form-label">Name *</label><input className="input" value={form.name} onChange={set('name')} required /></div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-group"><label className="form-label">Email</label><input className="input" type="email" value={form.email} onChange={set('email')} /></div>
            <div className="form-group"><label className="form-label">Phone</label><input className="input" value={form.phone} onChange={set('phone')} /></div>
          </div>
          <div className="form-group"><label className="form-label">Address</label><input className="input" value={form.address} onChange={set('address')} /></div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
            <div className="form-group"><label className="form-label">City</label><input className="input" value={form.city} onChange={set('city')} /></div>
            <div className="form-group"><label className="form-label">State</label><input className="input" value={form.state} onChange={set('state')} /></div>
            <div className="form-group"><label className="form-label">ZIP</label><input className="input" value={form.zip_code} onChange={set('zip_code')} /></div>
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? <span className="spinner" /> : vendor ? 'Save' : 'Create'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
