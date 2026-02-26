import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || '';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auto-redirect on 401
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export const authApi = {
  login: (email, password) => api.post('/api/auth/login', { email, password }),
  signup: (email, password, full_name) => api.post('/api/auth/signup', { email, password, full_name }),
  me: () => api.get('/api/auth/me'),
  pendingCount: () => api.get('/api/auth/pending-count'),
  createUser: (data) => api.post('/api/auth/users', data),
  listUsers: () => api.get('/api/auth/users'),
  updateRole: (userId, role) => api.put(`/api/auth/users/${userId}/role?role=${role}`),
  toggleActive: (userId) => api.put(`/api/auth/users/${userId}/toggle-active`),
};

export const invoiceApi = {
  list: (params) => api.get('/api/invoices', { params }),
  get: (id) => api.get(`/api/invoices/${id}`),
  update: (id, data) => api.put(`/api/invoices/${id}`, data),
  approve: (id) => api.post(`/api/invoices/${id}/approve`),
  importCsv: (file) => {
    const form = new FormData();
    form.append('file', file);
    return api.post('/api/invoices/import', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  createManual: (data, file) => {
    const form = new FormData();
    form.append('invoice_number', data.invoice_number);
    form.append('store_number', data.store_number);
    form.append('vendor_id', data.vendor_id);
    form.append('amount', data.amount);
    form.append('invoice_date', data.invoice_date);
    if (data.notes) form.append('notes', data.notes);
    if (file) form.append('file', file);
    return api.post('/api/invoices/create', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  getAttachmentUrl: (filename) => `${API_BASE}/api/invoices/attachment/${filename}`,
  ocr: (file) => {
    const form = new FormData();
    form.append('file', file);
    return api.post('/api/invoices/ocr', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

export const vendorApi = {
  list: () => api.get('/api/vendors'),
  get: (id) => api.get(`/api/vendors/${id}`),
  create: (data) => api.post('/api/vendors', data),
  update: (id, data) => api.put(`/api/vendors/${id}`, data),
  delete: (id) => api.delete(`/api/vendors/${id}`),
};

export const checkApi = {
  list: () => api.get('/api/checks'),
  generate: (data) => api.post('/api/checks', data),
  downloadPdf: (id) => api.get(`/api/checks/${id}/pdf`, { responseType: 'blob' }),
};

export default api;
