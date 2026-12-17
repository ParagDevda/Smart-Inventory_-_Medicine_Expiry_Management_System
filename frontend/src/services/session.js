// Keeps the JWT and its expiry. The backend returns { token, expiresAt } on login.
const TOKEN_KEY = 'medistock_token'
const EXPIRY_KEY = 'medistock_expires_at'

export const saveSession = ({ token, expiresAt }) => {
  localStorage.setItem(TOKEN_KEY, token)
  if (expiresAt) localStorage.setItem(EXPIRY_KEY, expiresAt)
  else localStorage.removeItem(EXPIRY_KEY)
}

export const clearSession = () => {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(EXPIRY_KEY)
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

/** The JWT subject is the admin's username. */
export function getUsername() {
  try {
    const payload = getToken().split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    return JSON.parse(atob(payload)).sub || 'Admin'
  } catch {
    return 'Admin'
  }
}
