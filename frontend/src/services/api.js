import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' }
})

// Auto-attach JWT
api.interceptors.request.use(config => {
  const token = localStorage.getItem('turbolink_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Handle 401 globally
api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('turbolink_token')
      localStorage.removeItem('turbolink_user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

// ── Auth ──────────────────────────────────────────────
export const authApi = {
  login:    (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
}

// ── Users ─────────────────────────────────────────────
export const userApi = {
  getProfile:    (id)       => api.get(`/users/${id}`),
  updateProfile: (id, data) => api.put(`/users/${id}`, data),
}

// ── Packages ──────────────────────────────────────────
export const packageApi = {
  getAll:    ()       => api.get('/packages'),
  getActive: ()       => api.get('/packages/public'),
  getById:   (id)     => api.get(`/packages/${id}`),
  create:    (data)   => api.post('/packages', data),
  update:    (id, data) => api.put(`/packages/${id}`, data),
  delete:    (id)     => api.delete(`/packages/${id}`),
}

// ── Customers ─────────────────────────────────────────
export const customerApi = {
  getAll:      ()       => api.get('/customers'),
  getById:     (id)     => api.get(`/customers/${id}`),
  getByUserId: (uid)    => api.get(`/customers/user/${uid}`),
  update:      (id, data) => api.put(`/customers/${id}`, data),
  delete:      (id)     => api.delete(`/customers/${id}`),
}

// ── Technicians ───────────────────────────────────────
export const technicianApi = {
  getAll:      ()       => api.get('/technicians'),
  getById:     (id)     => api.get(`/technicians/${id}`),
  getByUserId: (uid)    => api.get(`/technicians/user/${uid}`),
  update:      (id, data) => api.put(`/technicians/${id}`, data),
  delete:      (id)     => api.delete(`/technicians/${id}`),
}

// ── Subscriptions ─────────────────────────────────────
export const subscriptionApi = {
  getAll:        ()          => api.get('/subscriptions'),
  getByCustomer: (cid)       => api.get(`/subscriptions/customer/${cid}`),
  subscribe:     (data)      => api.post('/subscriptions', data),
  updateStatus:  (id, status) => api.patch(`/subscriptions/${id}/status`, { status }),
  cancel:        (id)        => api.post(`/subscriptions/${id}/cancel`),
  terminate:     (id)        => api.delete(`/subscriptions/${id}/terminate`),
  delete:        (id)        => api.delete(`/subscriptions/${id}`),
}

// ── Bills ─────────────────────────────────────────────
export const billApi = {
  getAll:           ()     => api.get('/bills'),
  getBySubscription: (sid) => api.get(`/bills/subscription/${sid}`),
  getById:          (id)   => api.get(`/bills/${id}`),
  updateStatus:     (id, status) => api.patch(`/bills/${id}/status`, { status }),
}

// ── Payments ──────────────────────────────────────────
export const paymentApi = {
  getAll: ()     => api.get('/payments'),
  pay:    (data) => api.post('/payments', data),
}

// ── Tickets ───────────────────────────────────────────
export const ticketApi = {
  getAll:        ()          => api.get('/tickets'),
  getByCustomer: (cid)       => api.get(`/tickets/customer/${cid}`),
  getByTech:     (tid)       => api.get(`/tickets/technician/${tid}`),
  create:        (data)      => api.post('/tickets', data),
  assign:        (id, techId) => api.patch(`/tickets/${id}/assign`, { technicianId: techId }),
  updateStatus:  (id, status) => api.patch(`/tickets/${id}/status`, { status }),
  delete:        (id)        => api.delete(`/tickets/${id}`),
}

// ── Installations ─────────────────────────────────────
export const installationApi = {
  getAll:        ()     => api.get('/installations'),
  getByCustomer: (cid)  => api.get(`/installations/customer/${cid}`),
  getByTech:     (tid)  => api.get(`/installations/technician/${tid}`),
  create:        (data) => api.post('/installations', data),
  updateStatus:  (id, status) => api.patch(`/installations/${id}/status`, { status }),
  delete:        (id)   => api.delete(`/installations/${id}`),
}

// ── Notifications ─────────────────────────────────────────────────────────────
export const notificationApi = {
  getByUser: (userId) => api.get(`/notifications/user/${userId}`),
  markRead:  (id)     => api.put(`/notifications/${id}/read`, {}),
}

export default api
