import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { invoiceApi, checkApi, vendorApi } from '../api/client';
import { FileText, CreditCard, Users, AlertCircle } from 'lucide-react';
import './DashboardPage.css';

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({ invoices: 0, checks: 0, vendors: 0, pending: 0 });
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([invoiceApi.list({}), checkApi.list(), vendorApi.list()])
      .then(([inv, chk, ven]) => {
        const invoices = inv.data;
        setStats({
          invoices: invoices.length,
          checks: chk.data.length,
          vendors: ven.data.length,
          pending: invoices.filter((i) => i.status === 'PENDING').length,
        });
        setRecent(invoices.slice(0, 5));
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page-loading"><span className="spinner" /></div>;

  const cards = [
    { label: 'Total Invoices', value: stats.invoices, icon: FileText, color: 'blue' },
    { label: 'Pending Approval', value: stats.pending, icon: AlertCircle, color: 'yellow' },
    { label: 'Checks Generated', value: stats.checks, icon: CreditCard, color: 'green' },
    { label: 'Vendors', value: stats.vendors, icon: Users, color: 'purple' },
  ];

  return (
    <div className="page-container">
      <div className="page-header">
        <div><h1 className="page-title">Dashboard</h1><p className="page-subtitle">Welcome back, {user?.full_name}</p></div>
      </div>
      <div className="stats-grid">
        {cards.map((c) => (
          <div key={c.label} className={`stat-card stat-${c.color}`}>
            <div className="stat-icon"><c.icon size={20} /></div>
            <div className="stat-value">{c.value}</div>
            <div className="stat-label">{c.label}</div>
          </div>
        ))}
      </div>
      <div className="card" style={{ padding: 0 }}>
        <div style={{ padding: '20px 20px 4px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>Recent Invoices</h3>
          <button className="btn btn-ghost" onClick={() => navigate('/invoices')} style={{ fontSize: '0.82rem' }}>View all</button>
        </div>
        {recent.length > 0 ? (
          <table className="data-table">
            <thead><tr><th>Status</th><th>Invoice #</th><th>Vendor</th><th>Amount</th></tr></thead>
            <tbody>
              {recent.map((inv) => (
                <tr key={inv.id} className="clickable" onClick={() => navigate(`/invoices/${inv.id}`)}>
                  <td><span className={`badge badge-${inv.status.toLowerCase()}`}>{inv.status}</span></td>
                  <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem' }}>{inv.invoice_number}</td>
                  <td>{inv.vendor_name}</td>
                  <td className="money">${parseFloat(inv.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="empty-state"><p>No invoices yet. Import a CSV to get started.</p></div>
        )}
      </div>
    </div>
  );
}
