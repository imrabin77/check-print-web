import { useState, useEffect } from 'react';
import { authApi } from '../api/client';
import { Shield, UserCheck, UserX, ChevronDown } from 'lucide-react';
import { format } from 'date-fns';

const ROLES = ['ADMIN', 'CLERK', 'VIEWER'];
const ROLE_COLORS = { ADMIN: 'var(--accent-red)', CLERK: 'var(--accent-blue)', VIEWER: 'var(--text-muted)' };

export default function AdminPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try { const { data } = await authApi.listUsers(); setUsers(data); }
    catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleRoleChange = async (userId, newRole) => {
    try { await authApi.updateRole(userId, newRole); load(); }
    catch (err) { alert(err.response?.data?.detail || 'Failed to update role'); }
  };

  const handleToggleActive = async (userId) => {
    try { await authApi.toggleActive(userId); load(); }
    catch (err) { alert(err.response?.data?.detail || 'Failed'); }
  };

  const pendingCount = users.filter(u => !u.is_active).length;

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">User Management</h1>
          <p className="page-subtitle">
            {users.length} user{users.length !== 1 ? 's' : ''}
            {pendingCount > 0 && <span style={{ color: 'var(--accent-red)', fontWeight: 600 }}> · {pendingCount} pending approval</span>}
          </p>
        </div>
      </div>

      <div className="alert alert-info" style={{ marginBottom: 20 }}>
        <strong>Roles:</strong> ADMIN = full control (approve, generate checks, manage users). CLERK & VIEWER = add/import invoices and view only.
        <br /><strong>Flow:</strong> New users sign up → account is disabled → you click Enable to activate.
      </div>

      <div className="card">
        {loading ? (
          <div className="page-loading"><span className="spinner" /></div>
        ) : users.length === 0 ? (
          <div className="empty-state"><Shield size={40} /><p>No users</p></div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th style={{ width: 120 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} style={!u.is_active ? { background: 'rgba(239, 68, 68, 0.04)' } : {}}>
                    <td style={{ fontWeight: 500 }}>
                      {u.full_name}
                      {!u.is_active && (
                        <span style={{ display: 'inline-block', marginLeft: 8, fontSize: '0.7rem', background: 'var(--accent-red)', color: '#fff', padding: '1px 6px', borderRadius: 10, fontWeight: 600, verticalAlign: 'middle' }}>
                          NEW
                        </span>
                      )}
                    </td>
                    <td style={{ color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)', fontSize: '0.85rem' }}>{u.email}</td>
                    <td>
                      <div style={{ position: 'relative', display: 'inline-block' }}>
                        <select
                          value={u.role}
                          onChange={(e) => handleRoleChange(u.id, e.target.value)}
                          style={{
                            appearance: 'none', background: 'var(--bg-input)', border: '1px solid var(--border-primary)',
                            borderRadius: 'var(--radius-sm)', padding: '4px 28px 4px 10px', color: ROLE_COLORS[u.role],
                            fontFamily: 'var(--font-sans)', fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer',
                            textTransform: 'uppercase', letterSpacing: '0.04em',
                          }}
                        >
                          {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                        </select>
                        <ChevronDown size={12} style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: 'var(--text-muted)' }} />
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${u.is_active ? 'badge-approved' : 'badge-void'}`}>
                        {u.is_active ? 'Active' : 'Pending'}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>{format(new Date(u.created_at), 'MM/dd/yyyy')}</td>
                    <td>
                      <button
                        className="btn btn-ghost"
                        style={{ padding: '4px 10px', fontSize: '0.78rem' }}
                        onClick={() => handleToggleActive(u.id)}
                      >
                        {u.is_active ? <><UserX size={13} /> Disable</> : <><UserCheck size={13} /> Enable</>}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
