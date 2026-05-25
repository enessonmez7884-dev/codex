const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    },
    ...options
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'API request failed');
  }
  return data;
}

export const api = {
  me: () => request('/api/auth/me'),
  login: (payload) => request('/api/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  register: (payload) => request('/api/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  logout: () => request('/api/auth/logout', { method: 'POST' }),
  products: (page = 1, limit = 20) => request(`/api/products?page=${page}&limit=${limit}`),
  myProducts: (page = 1, limit = 10) => request(`/api/products/mine?page=${page}&limit=${limit}`),
  myTickets: (page = 1, limit = 10) => request(`/api/tickets/my?page=${page}&limit=${limit}`),
  allTickets: (page = 1, limit = 20) => request(`/api/tickets/my?page=${page}&limit=${limit}`),
  createTicket: (payload) => request('/api/tickets', { method: 'POST', body: JSON.stringify(payload) }),
  closeTicket: (id) => request(`/api/tickets/${id}/close`, { method: 'PATCH' }),
  ticketById: (id) => request(`/api/tickets/${id}`),
  replyTicket: (id, payload) => request(`/api/tickets/${id}/messages`, { method: 'POST', body: JSON.stringify(payload) }),
  dashboardSummary: () => request('/api/dashboard/summary'),
  myPurchases: (page = 1, limit = 10) => request(`/api/purchases/my?page=${page}&limit=${limit}`),
  allPurchases: (page = 1, limit = 20) => request(`/api/purchases/all?page=${page}&limit=${limit}`),
  manualPurchase: (productId) => request('/api/purchases/manual', { method: 'POST', body: JSON.stringify({ productId }) }),
  purchaseDownloadLink: (purchaseId) => request(`/api/purchases/${purchaseId}/download-link`),
  createProduct: (payload) => request('/api/products', { method: 'POST', body: JSON.stringify(payload) }),
  deleteProduct: (id) => request(`/api/products/${id}`, { method: 'DELETE' }),
  updateProductMeta: (id, payload) => request(`/api/products/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  createProductAssets: async (file, image) => {
    const form = new FormData();
    form.append('file', file);
    form.append('image', image);
    const res = await fetch(`${API_BASE_URL}/api/uploads/product-assets`, { method: 'POST', credentials: 'include', body: form });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Upload failed');
    return data;
  },
  updateProductAssets: async (productId, file, image) => {
    const form = new FormData();
    if (file) form.append('file', file);
    if (image) form.append('image', image);
    const res = await fetch(`${API_BASE_URL}/api/uploads/product-assets/${productId}`, {
      method: 'PATCH',
      credentials: 'include',
      body: form
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Upload failed');
    return data;
  }
};
