import axios from 'axios'
import { clearSession, getToken } from './session'

// Backend: Spring Boot, server.port=8085. Every route except POST /api/auth/login and /api/auth/register needs a Bearer JWT.
// Roles: ADMIN (everything), PHARMACIST (medicines, batches, sales, reports), CASHIER (read medicines + record sales).
const baseURL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8085').replace(/\/$/, '')

export const api = axios.create({ baseURL, headers: { 'Content-Type': 'application/json' } })

api.interceptors.request.use(config => {
  const token = getToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(response => response, error => {
  const isLogin = error.config?.url?.includes('/api/auth/login')
  if (error.response?.status === 401 && !isLogin) {
    clearSession()
    if (window.location.pathname !== '/login') window.location.assign('/login')
  }
  return Promise.reject(error)
})

/* ---------- Endpoints (see INTEGRATION_REPORT.md for the DTOs) ---------- */

export const authApi = {
  // -> { token, expiresAt, username, fullName, role }   (403 ACCOUNT_DISABLED when the account is not approved yet)
  login: ({ username, password }) => api.post('/api/auth/login', { username, password }),
  // Public sign-up. The account is always DISABLED until an admin enables it. `role` is the requested role
  // (PHARMACIST or CASHIER, default CASHIER; ADMIN is rejected with 409). -> { message }
  register: ({ username, password, fullName, role }) => api.post('/api/auth/register', { username, password, fullName, role })
}

// ADMIN only
export const userApi = {
  // -> [{ id, username, fullName, role, enabled, createdAt }]
  list: () => api.get('/api/users'),
  // { username, password, fullName, role } -> UserResponse (created enabled)
  create: payload => api.post('/api/users', payload),
  // { role, enabled } -> UserResponse   (409 OPERATION_NOT_ALLOWED if you change your own role or disable yourself)
  update: (id, payload) => api.put(`/api/users/${id}`, payload)
}

export const medicineApi = {
  // -> { content, page, size, totalElements, totalPages }   (size is capped at 100 by the backend)
  list: ({ search = '', page = 0, size = 10 } = {}) =>
    api.get('/api/medicines', { params: { search: search || undefined, page, size } }),
  get: id => api.get(`/api/medicines/${id}`),
  // { name, manufacturer, category, unitPrice, reorderLevel, batch: { batchNumber, quantity, expiryDate } }
  create: payload => api.post('/api/medicines', payload),
  // { name, manufacturer, category, unitPrice, reorderLevel }
  update: (id, payload) => api.put(`/api/medicines/${id}`, payload),
  // { batchNumber, quantity, expiryDate }
  addBatch: (id, payload) => api.post(`/api/medicines/${id}/batches`, payload),
  updateBatch: (id, batchId, payload) => api.put(`/api/medicines/${id}/batches/${batchId}`, payload),
  // -> [{ id, name, reorderLevel, availableQuantity }]
  lowStock: () => api.get('/api/medicines/low-stock'),
  // -> [{ medicineId, medicineName, batchId, batchNumber, quantity, expiryDate, daysLeft }]
  expiring: (days = 30) => api.get('/api/medicines/expiring', { params: { days } })
}

export const salesApi = {
  // { items: [{ medicineId, quantity }] } -> { id, soldAt, totalAmount, lines: [...] }
  create: payload => api.post('/api/sales', payload)
}

export const reportApi = {
  // date is optional (YYYY-MM-DD); the server defaults to "today" in its own time zone.
  // -> { date, saleCount, unitsSold, totalRevenue, items: [{ medicineId, medicineName, quantity, amount }] }
  dailySales: date => api.get('/api/reports/daily-sales', { params: { date: date || undefined } })
}

/** Walks every page of GET /api/medicines (max 100 per page). */
export async function fetchAllMedicines(search = '') {
  const size = 100
  let page = 0
  let totalPages = 1
  const all = []
  while (page < totalPages) {
    const { data } = await medicineApi.list({ search, page, size })
    all.push(...data.content)
    totalPages = data.totalPages
    page += 1
  }
  return all
}

/* ---------- Error helpers: backend error body is
   { timestamp, status, error: CODE, message, path, fieldErrors: { field: message } } ---------- */

/** Field errors keyed like the form inputs ("batch.quantity" -> "quantity"). */
export function getFieldErrors(error) {
  const raw = error?.response?.data?.fieldErrors || {}
  return Object.fromEntries(Object.entries(raw).map(([key, msg]) => [key.replace(/^batch\./, ''), msg]))
}

export const getErrorCode = error => error?.response?.data?.error

export function getErrorMessage(error) {
  const data = error?.response?.data
  const fields = Object.entries(getFieldErrors(error))
  if (fields.length) return `Please check: ${fields.map(([k, v]) => `${k} – ${v}`).join('; ')}`
  if (data?.message) return data.message
  if (error?.code === 'ERR_NETWORK') return `Cannot reach the server at ${baseURL}. Is the backend running and is CORS allowing this origin?`
  if (error?.response?.status === 403) return 'Access denied.'
  return error?.message || 'Something went wrong.'
}
