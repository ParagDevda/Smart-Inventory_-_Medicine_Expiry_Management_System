// Keeps the JWT, its expiry and who is signed in.
// Backend login response: { token, expiresAt, username, fullName, role }
const TOKEN_KEY = 'medistock_token'
const EXPIRY_KEY = 'medistock_expires_at'
const USER_KEY = 'medistock_user'

export const ROLES = { ADMIN: 'ADMIN', PHARMACIST: 'PHARMACIST', CASHIER: 'CASHIER' }
export const ROLE_LABELS = { ADMIN: 'Administrator', PHARMACIST: 'Pharmacist', CASHIER: 'Cashier' }

export const saveSession = ({ token, expiresAt, username, fullName, role }) => {
  localStorage.setItem(TOKEN_KEY, token)
  if (expiresAt) localStorage.setItem(EXPIRY_KEY, expiresAt)
  else localStorage.removeItem(EXPIRY_KEY)
  localStorage.setItem(USER_KEY, JSON.stringify({ username, fullName, role }))
}

export const clearSession = () => {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(EXPIRY_KEY)
  localStorage.removeItem(USER_KEY)
}

export const getToken = () => localStorage.getItem(TOKEN_KEY)
export const getExpiry = () => {
  const value = localStorage.getItem(EXPIRY_KEY)
  const time = value ? Date.parse(value) : NaN
  return Number.isNaN(time) ? null : time
}

export function isSessionValid() {
  if (!getToken()) return false
  const expiry = getExpiry()
  return expiry === null || expiry > Date.now()
}

function jwtPayload() {
  try {
    const part = getToken().split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    return JSON.parse(atob(part))
  } catch {
    return {}
  }
}

function storedUser() {
  try { return JSON.parse(localStorage.getItem(USER_KEY)) || {} } catch { return {} }
}

/** Falls back to the JWT ("sub" and "roles" claims) for sessions saved before the profile was stored. */
export const getUsername = () => storedUser().username || jwtPayload().sub || 'User'
export const getFullName = () => storedUser().fullName || ''
export const getDisplayName = () => getFullName() || getUsername()
export const getRole = () => storedUser().role || jwtPayload().roles?.[0] || null
export const getRoleLabel = () => ROLE_LABELS[getRole()] || 'User'

export const hasRole = (...roles) => roles.includes(getRole())

/* Mirrors the backend SecurityConfig:
   - ADMIN / PHARMACIST: create + edit medicines and batches, daily-sales report
   - CASHIER: read medicines, low-stock, expiring and record sales only
   - ADMIN only: /api/users */
export const canManageCatalog = () => hasRole(ROLES.ADMIN, ROLES.PHARMACIST)
export const canViewReports = () => hasRole(ROLES.ADMIN, ROLES.PHARMACIST)
export const canManageUsers = () => hasRole(ROLES.ADMIN)
