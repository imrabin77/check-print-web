import { useState, useRef, useEffect } from 'react';
import { invoiceApi, vendorApi } from '../../api/client';
import { Upload, FileUp, CheckCircle, X, FileSpreadsheet, Camera, FileText, Loader } from 'lucide-react';

const TABS = [
  { id: 'bulk', label: 'CSV / Excel', icon: FileSpreadsheet },
  { id: 'upload', label: 'PDF / Image', icon: Camera },
];

export default function ImportModal({ onClose, onDone }) {
  const [tab, setTab] = useState('bulk');

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" style={{ maxWidth: 600 }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h2 className="modal-title" style={{ margin: 0 }}>Import Invoice</h2>
          <button className="btn btn-ghost" onClick={onClose} style={{ padding: 6 }}><X size={18} /></button>
        </div>

        <div style={{ display: 'flex', gap: 4, marginBottom: 20, background: 'var(--bg-input)', borderRadius: 'var(--radius-sm)', padding: 4 }}>
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              style={{
                flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                padding: '10px 16px', border: 'none', borderRadius: 'var(--radius-sm)', cursor: 'pointer',
                fontSize: '0.88rem', fontWeight: 500, fontFamily: 'var(--font-sans)', transition: 'all 0.15s',
                background: tab === t.id ? 'var(--accent-blue)' : 'transparent',
                color: tab === t.id ? '#fff' : 'var(--text-secondary)',
              }}
            >
              <t.icon size={16} /> {t.label}
            </button>
          ))}
        </div>

        {tab === 'bulk' ? (
          <BulkImportTab onClose={onClose} onDone={onDone} />
        ) : (
          <ManualUploadTab onClose={onClose} onDone={onDone} />
        )}
      </div>
    </div>
  );
}

function BulkImportTab({ onClose, onDone }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const inputRef = useRef();

  const handleUpload = async () => {
    if (!file) return;
    setLoading(true); setError('');
    try { const { data } = await invoiceApi.importCsv(file); setResult(data); }
    catch (err) {
      const detail = err.response?.data?.detail;
      setError(typeof detail === 'string' ? detail : 'Import failed');
    }
    finally { setLoading(false); }
  };

  const isValid = file && /\.(csv|xlsx|xls)$/i.test(file.name);

  return result ? (
    <div>
      <div className="alert alert-success" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <CheckCircle size={18} /> Import complete
      </div>
      <div className="detail-grid" style={{ gap: 12, marginTop: 16 }}>
        {[['Total Rows', result.total_rows, null], ['Imported', result.imported, 'var(--accent-green)'], ['Skipped', result.skipped_duplicates, null]].map(([label, val, color]) => (
          <div key={label} className="detail-item" style={{ padding: 12, background: 'var(--bg-input)', borderRadius: 'var(--radius-sm)' }}>
            <div className="detail-label">{label}</div>
            <div className="detail-value" style={color ? { color } : {}}>{val}</div>
          </div>
        ))}
      </div>
      {result.errors.length > 0 && (
        <div style={{ marginTop: 16 }}>
          <p style={{ fontSize: '0.85rem', color: 'var(--accent-red)', marginBottom: 6 }}>Errors:</p>
          <div style={{ maxHeight: 120, overflowY: 'auto', fontSize: '0.82rem', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>
            {result.errors.map((e, i) => <div key={i}>{e}</div>)}
          </div>
        </div>
      )}
      <div className="modal-actions"><button className="btn btn-primary" onClick={onDone}>Done</button></div>
    </div>
  ) : (
    <div>
      {error && <div className="alert alert-error">{error}</div>}
      <div
        style={{ border: '2px dashed var(--border-primary)', borderRadius: 'var(--radius-md)', padding: '40px 20px', textAlign: 'center', cursor: 'pointer', transition: 'border-color 0.15s' }}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); e.currentTarget.style.borderColor = 'var(--accent-blue)'; }}
        onDragLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border-primary)'; }}
        onDrop={(e) => { e.preventDefault(); e.currentTarget.style.borderColor = 'var(--border-primary)'; const f = e.dataTransfer.files[0]; if (f && /\.(csv|xlsx|xls)$/i.test(f.name)) setFile(f); }}
      >
        <FileUp size={32} style={{ color: 'var(--text-muted)', marginBottom: 12 }} />
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>{file ? file.name : 'Click or drag CSV / Excel file here'}</p>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.78rem', marginTop: 6 }}>
          Required columns: invoice_number, store_number, vendor_name, amount
        </p>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.74rem', marginTop: 4 }}>
          Supports .csv, .xlsx, .xls
        </p>
      </div>
      <input ref={inputRef} type="file" accept=".csv,.xlsx,.xls" style={{ display: 'none' }} onChange={(e) => setFile(e.target.files[0])} />
      <div className="modal-actions">
        <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" onClick={handleUpload} disabled={!isValid || loading}>
          {loading ? <span className="spinner" /> : <><Upload size={16} /> Upload</>}
        </button>
      </div>
    </div>
  );
}

function ManualUploadTab({ onClose, onDone }) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [vendors, setVendors] = useState([]);
  const [form, setForm] = useState({ invoice_number: '', store_number: '', vendor_id: '', amount: '', invoice_date: '', notes: '' });
  const [loading, setLoading] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [ocrDone, setOcrDone] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const inputRef = useRef();

  useEffect(() => {
    vendorApi.list().then(({ data }) => setVendors(data)).catch(console.error);
  }, []);

  const handleFile = async (f) => {
    if (!f) return;
    setFile(f);
    setOcrDone(false);

    // Preview
    if (f.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => setPreview({ type: 'image', url: e.target.result });
      reader.readAsDataURL(f);
    } else if (f.type === 'application/pdf') {
      setPreview({ type: 'pdf', name: f.name });
    } else {
      setPreview({ type: 'file', name: f.name });
    }

    // Run OCR
    setScanning(true);
    try {
      const { data } = await invoiceApi.ocr(f);
      setForm((prev) => ({
        ...prev,
        invoice_number: data.invoice_number || prev.invoice_number,
        amount: data.amount || prev.amount,
        invoice_date: data.invoice_date || prev.invoice_date,
      }));
      setOcrDone(true);
    } catch (err) {
      console.warn('OCR failed:', err);
      // Silent fail — user can still fill manually
    } finally {
      setScanning(false);
    }
  };

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.vendor_id) { setError('Please select a vendor'); return; }
    setLoading(true); setError('');
    try {
      await invoiceApi.createManual(form, file);
      setSuccess(true);
    } catch (err) {
      const detail = err.response?.data?.detail;
      setError(typeof detail === 'string' ? detail : 'Failed to upload invoice');
    } finally { setLoading(false); }
  };

  if (success) {
    return (
      <div>
        <div className="alert alert-success" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <CheckCircle size={18} /> Invoice uploaded successfully
        </div>
        <div className="modal-actions"><button className="btn btn-primary" onClick={onDone}>Done</button></div>
      </div>
    );
  }

  return (
    <div>
      {error && <div className="alert alert-error">{error}</div>}

      {/* File upload area */}
      <div
        style={{
          border: '2px dashed var(--border-primary)', borderRadius: 'var(--radius-md)',
          padding: preview ? '12px' : '30px 20px', textAlign: 'center', cursor: 'pointer',
          transition: 'border-color 0.15s', marginBottom: 20, overflow: 'hidden',
          position: 'relative',
        }}
        onClick={() => !scanning && inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); e.currentTarget.style.borderColor = 'var(--accent-blue)'; }}
        onDragLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border-primary)'; }}
        onDrop={(e) => { e.preventDefault(); e.currentTarget.style.borderColor = 'var(--border-primary)'; handleFile(e.dataTransfer.files[0]); }}
      >
        {scanning && (
          <div style={{
            position: 'absolute', inset: 0, background: 'rgba(15,17,23,0.85)',
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            zIndex: 10, borderRadius: 'var(--radius-md)',
          }}>
            <Loader size={24} style={{ color: 'var(--accent-blue)', animation: 'spin 1s linear infinite' }} />
            <p style={{ color: 'var(--accent-blue)', fontSize: '0.88rem', marginTop: 8, fontWeight: 500 }}>Scanning invoice...</p>
          </div>
        )}
        {preview ? (
          preview.type === 'image' ? (
            <div style={{ position: 'relative' }}>
              <img src={preview.url} alt="Preview" style={{ maxWidth: '100%', maxHeight: 200, borderRadius: 'var(--radius-sm)', objectFit: 'contain' }} />
              <p style={{ color: 'var(--text-muted)', fontSize: '0.78rem', marginTop: 8 }}>
                {ocrDone ? '✓ Scanned — review fields below' : 'Click to change file'}
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 8 }}>
              <FileText size={28} style={{ color: 'var(--accent-red)', flexShrink: 0 }} />
              <div style={{ textAlign: 'left', flex: 1, minWidth: 0 }}>
                <p style={{ color: 'var(--text-primary)', fontSize: '0.88rem', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{file?.name}</p>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.76rem' }}>
                  {ocrDone ? '✓ Scanned — review fields below' : 'Click to change'}
                </p>
              </div>
            </div>
          )
        ) : (
          <>
            <Camera size={28} style={{ color: 'var(--text-muted)', marginBottom: 10 }} />
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>Upload PDF or photo of invoice</p>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.74rem', marginTop: 4 }}>PDF, JPG, PNG — auto-scans to fill in fields</p>
          </>
        )}
      </div>
      <input ref={inputRef} type="file" accept=".pdf,.jpg,.jpeg,.png,.gif,.webp,.tiff,.bmp" style={{ display: 'none' }} onChange={(e) => handleFile(e.target.files[0])} />

      {/* Form */}
      <form onSubmit={handleSubmit}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div className="form-group">
            <label className="form-label">Invoice Number *</label>
            <input className="input" value={form.invoice_number} onChange={set('invoice_number')} placeholder="INV-001"
              required style={ocrDone && form.invoice_number ? { borderColor: 'var(--accent-green)' } : {}} />
          </div>
          <div className="form-group">
            <label className="form-label">Store Number *</label>
            <input className="input" value={form.store_number} onChange={set('store_number')} placeholder="100" required />
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">Vendor *</label>
          {vendors.length === 0 ? (
            <p style={{ color: 'var(--accent-red)', fontSize: '0.85rem', margin: '4px 0' }}>
              No vendors found. Add vendors in the Vendors section first.
            </p>
          ) : (
            <select className="select" value={form.vendor_id} onChange={set('vendor_id')} required style={{ width: '100%' }}>
              <option value="">Select a vendor...</option>
              {vendors.map((v) => (
                <option key={v.id} value={v.id}>{v.name}</option>
              ))}
            </select>
          )}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div className="form-group">
            <label className="form-label">Amount *</label>
            <input className="input" type="number" step="0.01" value={form.amount} onChange={set('amount')} placeholder="0.00"
              required style={ocrDone && form.amount ? { borderColor: 'var(--accent-green)' } : {}} />
          </div>
          <div className="form-group">
            <label className="form-label">Invoice Date *</label>
            <input className="input" type="date" value={form.invoice_date} onChange={set('invoice_date')}
              required style={ocrDone && form.invoice_date ? { borderColor: 'var(--accent-green)' } : {}} />
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">Notes</label>
          <input className="input" value={form.notes} onChange={set('notes')} placeholder="Optional notes..." />
        </div>
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={loading || vendors.length === 0 || scanning}>
            {loading ? <span className="spinner" /> : <><Upload size={16} /> Upload Invoice</>}
          </button>
        </div>
      </form>
    </div>
  );
}
