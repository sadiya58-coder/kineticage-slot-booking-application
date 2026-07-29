import api from './axios';

export const authApi = {
  register: (payload) => api.post('/auth/register', payload).then((r) => r.data),
  login: (payload) => api.post('/auth/login', payload).then((r) => r.data),
  logout: () => api.post('/auth/logout').then((r) => r.data),
  getMe: () => api.get('/auth/me').then((r) => r.data),
};

export const serviceApi = {
  getAll: () => api.get('/services').then((r) => r.data),
  getOne: (idOrSlug) => api.get(`/services/${idOrSlug}`).then((r) => r.data),
};

export const slotApi = {
  getAvailable: (serviceIdOrSlug, date) =>
    api
      .get('/slots', { params: { service: serviceIdOrSlug, ...(date ? { date } : {}) } })
      .then((r) => r.data),
};

export const bookingApi = {
  create: (payload) => api.post('/bookings', payload).then((r) => r.data),
  getMine: (type = 'all') => api.get('/bookings/my', { params: { type } }).then((r) => r.data),
  getOne: (id) => api.get(`/bookings/${id}`).then((r) => r.data),
  cancel: (id, reason) => api.patch(`/bookings/${id}/cancel`, { reason }).then((r) => r.data),
};

export const paymentApi = {
  getMine: () => api.get('/payments/my').then((r) => r.data),
};

export const userApi = {
  getProfile: () => api.get('/users/profile').then((r) => r.data),
  updateProfile: (payload) => api.put('/users/profile', payload).then((r) => r.data),
  changePassword: (payload) => api.put('/users/change-password', payload).then((r) => r.data),
  getDashboardSummary: () => api.get('/users/dashboard-summary').then((r) => r.data),
};
