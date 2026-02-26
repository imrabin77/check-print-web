import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { invoiceApi, checkApi } from '../api/client';
import { ArrowLeft, CheckCircle, CreditCard, Paperclip } from 'lucide-react';
import { format } from 'date-fns';

export default function InvoiceDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { hasRole } = useAuth();
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState('');

  useEffect(() => {
    invoiceApi.get(id).then(({ data }) => setInvoice(data)).catch(() => navigate('/invoices')).finally(() => setLoading(false));
  }, [id, navigate]);

  const approve = async () => {
    setBusy('approve');
    try { const { data } = await invoiceApi.approve(id); setInvoice(data); }
    catch (err) { alert(err.response?.data?.detail || 'Failed'); }
    finally { setBusy(''); }
  };

  const genCheck = async () => {
    setBusy('check');
    try { await checkApi.generate({ invoice_id: parseInt(id) }); const { data } = await invoiceApi.get(id); setInvoice(data); }
    catch (err) { alert(err.response?.data?.detail || 'Failed'); }
    finally { setBusy(''); }
  };

  if (loading) return <div className="page-loading"><span className="spinner" /></div>;
  if (!invoice) return null;

  return (
    <div className="page-container">
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <button className="btn btn-ghost" onClick={() => navigate('/invoices')} style={{ padding: 8 }}><ArrowLeft size={18} /></button>
          <div><h1 className="page-title">Invoice {invoice.invoice_number}</h1><p className="page-subtitle">{invoice.vendor_name}</p></div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          {invoice.status === 'PENDING' && hasRole('ADMIN') && (
            <button className="btn btn-success" onClick={approve} disabled={!!busy}>
              {busy === 'approve' ? <span className="spinner" /> : <><CheckCircle size={16} /> Approve</>}
            </button>
          )}
          {invoice.status === 'APPROVED' && !invoice.check_id && hasRole('ADMIN') && (
            <button className="btn btn-primary" onClick={genCheck} disabled={!!busy}>
              {busy === 'check' ? <span className="spinner" /> : <><CreditCard size={16} /> Generate Check</>}
            </button>
          )}
        </div>
      </div>
      <div className="card" style={{ padding: 0 }}>
        <div style={{ padding: '24px 24px 8px' }}><span className={`badge badge-${invoice.status.toLowerCase()}`}>{invoice.status.replace('_', ' ')}</span></div>
        <div className="detail-grid" style={{ padding: '16px 8px 24px' }}>
          {[
            ['Invoice Number', invoice.invoice_number, { fontFamily: 'var(--font-mono)' }],
            ['Store Number', invoice.store_number || 'N/A', { fontFamily: 'var(--font-mono)', color: 'var(--accent-purple)' }],
            ['Vendor', invoice.vendor_name],
            ['Amount', `$${parseFloat(invoice.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}`, { fontFamily: 'var(--font-mono)' }],
            ['Invoice Date', format(new Date(invoice.invoice_date), 'MMMM d, yyyy')],
            ['Check Number', invoice.check_number || 'Not assigned', { color: invoice.check_number ? 'var(--accent-blue)' : 'var(--text-muted)', fontFamily: 'var(--font-mono)' }],
            ['Imported By', invoice.imported_by_name || 'Unknown'],
            ['Imported', format(new Date(invoice.imported_at), 'MMMM d, yyyy h:mm a')],
          ].map(([label, value, style]) => (
            <div key={label} className="detail-item">
              <div className="detail-label">{label}</div>
              <div className="detail-value" style={style || {}}>{value}</div>
            </div>
          ))}
        </div>
        {invoice.notes && (
          <div style={{ padding: '0 24px 24px' }}>
            <div className="detail-label">Notes</div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginTop: 4 }}>{invoice.notes}</div>
          </div>
        )}
        {invoice.attachment_filename && (
          <div style={{ padding: '0 24px 24px' }}>
            <div className="detail-label" style={{ marginBottom: 8 }}>
              <Paperclip size={12} style={{ display: 'inline', marginRight: 4 }} /> Attachment
            </div>
            {invoice.attachment_filename.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
              <a href={invoiceApi.getAttachmentUrl(invoice.attachment_filename)} target="_blank" rel="noopener noreferrer">
                <img
                  src={invoiceApi.getAttachmentUrl(invoice.attachment_filename)}
                  alt="Invoice attachment"
                  style={{ maxWidth: '100%', maxHeight: 400, borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-primary)' }}
                />
              </a>
            ) : (
              <a
                href={invoiceApi.getAttachmentUrl(invoice.attachment_filename)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-ghost"
                style={{ display: 'inline-flex' }}
              >
                <Paperclip size={14} /> View Attachment (PDF)
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
