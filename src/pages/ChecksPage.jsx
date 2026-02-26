import { useState, useEffect } from 'react';
import { checkApi } from '../api/client';
import { CreditCard, Download } from 'lucide-react';
import { format } from 'date-fns';

export default function ChecksPage() {
  const [checks, setChecks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { checkApi.list().then(({ data }) => setChecks(data)).catch(console.error).finally(() => setLoading(false)); }, []);

  const download = async (chk) => {
    try {
      const { data } = await checkApi.downloadPdf(chk.id);
      const url = URL.createObjectURL(new Blob([data], { type: 'application/pdf' }));
      const a = document.createElement('a'); a.href = url; a.download = `check_${chk.check_number}.pdf`; a.click(); URL.revokeObjectURL(url);
    } catch { alert('Download failed'); }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div><h1 className="page-title">Checks</h1><p className="page-subtitle">{checks.length} check{checks.length !== 1 ? 's' : ''} generated</p></div>
      </div>
      <div className="card">
        {loading ? <div className="page-loading"><span className="spinner" /></div> : checks.length === 0 ? (
          <div className="empty-state"><CreditCard size={40} /><p>No checks generated yet</p></div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead><tr><th>Check #</th><th>Vendor</th><th>Invoice #</th><th>Amount</th><th>Status</th><th>Issue Date</th><th style={{ width: 80 }}></th></tr></thead>
              <tbody>
                {checks.map((c) => (
                  <tr key={c.id}>
                    <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 600, fontSize: '0.85rem' }}>{c.check_number}</td>
                    <td>{c.vendor_name}</td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{c.invoice_number || '—'}</td>
                    <td className="money">${parseFloat(c.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                    <td><span className={`badge badge-${c.status.toLowerCase()}`}>{c.status}</span></td>
                    <td>{format(new Date(c.issue_date), 'MM/dd/yyyy')}</td>
                    <td><button className="btn btn-ghost" style={{ padding: 6 }} onClick={() => download(c)} title="Download PDF"><Download size={15} /></button></td>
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
