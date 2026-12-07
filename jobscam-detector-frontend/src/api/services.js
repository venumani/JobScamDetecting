import api from './client'

// DRF returns a plain array here (no pagination configured), but tolerate { results: [] } too.
export const getList = (data) => (Array.isArray(data) ? data : data?.results || [])

export const authApi = {
  login: (username, password) => api.post('/api/auth/login/', { username, password }).then((r) => r.data),
  register: (payload) => api.post('/api/auth/register/', payload).then((r) => r.data)
}

export const jobsApi = {
  list: () => api.get('/api/jobs/').then((r) => getList(r.data)),
  get: (id) => api.get(`/api/jobs/${id}/`).then((r) => r.data),
  create: (data) => api.post('/api/jobs/', data).then((r) => r.data),
  update: (id, data) => api.put(`/api/jobs/${id}/`, data).then((r) => r.data),
  remove: (id) => api.delete(`/api/jobs/${id}/`),
  analyze: (id) => api.get(`/api/jobs/${id}/analyze/`).then((r) => r.data)
}

export const reportsApi = {
  list: () => api.get('/api/reports/').then((r) => getList(r.data)),
  create: (data) => api.post('/api/reports/', data).then((r) => r.data)
}
