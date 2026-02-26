import { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { invoiceApi } from '../api/client';
import { Upload, Search, FileText, ArrowUp, ArrowDown, ArrowUpDown } from 'lucide-react';
import ImportModal from '../components/invoices/ImportModal';
import { format } from 'date-fns';

const STATUSES = ['ALL', 'PENDING', 'APPROVED', 'CHECK_GENERATED', 'PRINTED', 'VOID'];

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [showImport, setShowImport] = useState(false);
  const [sortField, setSortField] = useState(null); // 'invoice_date' | 'imported_at'
  const [sortDir, setSortDir] = useState('desc'); // 'asc' | 'desc'
  const { hasRole } = useAuth();
  const navigate = useNavigate();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (statusFilter !== 'ALL') params.status = statusFilter;
      const { data } = await invoiceApi.list(params);
      setInvoices(data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, [statusFilter]);

  useEffect(() => { load(); }, [load]);

  // Client-side search across all visible columns
  const filtered = useMemo(() => {
    if (!search.trim()) return invoices;
    const q = search.toLowerCase().trim();
    return invoices.filter((inv) =>
      inv.invoice_number?.toLowerCase().includes(q) ||
      inv.store_number?.toLowerCase().includes(q) ||
      inv.vendor_name?.toLowerCase().includes(q) ||
      String(inv.amount).includes(q) ||
      inv.check_number?.toLowerCase().includes(q) ||
      inv.imported_by_name?.toLowerCase().includes(q) ||
      inv.invoice_date?.includes(q) ||
      format(new Date(inv.imported_at), 'MM/dd/yyyy').includes(q)
    );
  }, [invoices, search]);

  // Sort
  const sorted = useMemo(() => {
    if (!sortField) return filtered;
    return [...filtered].sort((a, b) => {
      let va = a[sortField], vb = b[sortField];
      if (!va) return 1;
      if (!vb) return -1;
      if (sortField === 'invoice_date' || sortField === 'imported_at') {
        va = new Date(va).getTime();
        vb = new Date(vb).getTime();
      }
      if (va < vb) return sortDir === 'asc' ? -1 : 1;
      if (va > vb) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
  }, [filtered, sortField, sortDir]);

  const toggleSort = (field) => {
    if (sortField === field) {
      if (sortDir === 'desc') setSortDir('asc');
      else { setSortField(null); setSortDir('desc'); }
    } else {
      setSortField(field);
      setSortDir('desc');
    }
  };

  const SortIcon = ({ field }) => {
    if (sortField !== field) return <ArrowUpDown size={12} style={{ opacity: 0.3, marginLeft: 4 }} />;
    return sortDir === 'asc'
      ? <ArrowUp size={12} style={{ marginLeft: 4, color: 'var(--accent-blue)' }} />
      : <ArrowDown size={12} style={{ marginLeft: 4, color: 'var(--accent-blue)' }} />;
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Invoices</h1>
          <p className="page-subtitle">{sorted.length} invoice{sorted.length !== 1 ? 's' : ''}</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowImport(true)}><Upload size={16} /> Import Invoice</button>
      </div>
      <div className="card">
        <div className="toolbar">
          <div style={{ position: 'relative', flex: 1, maxWidth: 360 }}>
            <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input className="input" placeholder="Search invoice #, store, vendor, amount, check #, user..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ paddingLeft: 36 }} />
          </div>
          <select className="select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ maxWidth: 180 }}>
            {STATUSES.map((s) => <option key={s} value={s}>{s === 'ALL' ? 'All Statuses' : s.replace('_', ' ')}</option>)}
          </select>
        </div>
        {loading ? (
          <div className="page-loading"><span className="spinner" /></div>
        ) : sorted.length === 0 ? (
          <div className="empty-state"><FileText size={40} /><p>No invoices found</p></div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Status</th>
                  <th>Invoice #</th>
                  <th>Store #</th>
                  <th>Vendor</th>
                  <th>Amount</th>
                  <th style={{ cursor: 'pointer', userSelect: 'none' }} onClick={() => toggleSort('invoice_date')}>
                    Invoice Date <SortIcon field="invoice_date" />
                  </th>
                  <th>Check #</th>
                  <th>Imported By</th>
                  <th style={{ cursor: 'pointer', userSelect: 'none' }} onClick={() => toggleSort('imported_at')}>
                    Imported <SortIcon field="imported_at" />
                  </th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((inv) => (
                  <tr key={inv.id} className="clickable" onClick={() => navigate(`/invoices/${inv.id}`)}>
                    <td><span className={`badge badge-${inv.status.toLowerCase()}`}>{inv.status.replace('_', ' ')}</span></td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem' }}>{inv.invoice_number}</td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem', color: 'var(--accent-purple)' }}>{inv.store_number || '—'}</td>
                    <td>{inv.vendor_name}</td>
                    <td className="money">${parseFloat(inv.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                    <td>{format(new Date(inv.invoice_date), 'MM/dd/yyyy')}</td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem', color: inv.check_number ? 'var(--accent-blue)' : 'var(--text-muted)' }}>{inv.check_number || '—'}</td>
                    <td style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{inv.imported_by_name || '—'}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{format(new Date(inv.imported_at), 'MM/dd/yyyy')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {showImport && <ImportModal onClose={() => setShowImport(false)} onDone={() => { setShowImport(false); load(); }} />}
    </div>
  );
}
