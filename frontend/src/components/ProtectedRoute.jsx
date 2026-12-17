import { useEffect } from 'react'
import { Navigate, Outlet, useNavigate } from 'react-router-dom'
import { clearSession, getExpiry, isSessionValid } from '../services/session'

export default function ProtectedRoute() {
  const navigate = useNavigate()
  const valid = isSessionValid()

  // Log out automatically when the JWT (60 min by default) expires.
  useEffect(() => {
    const expiry = getExpiry()
    if (!valid || expiry === null) return
    const timer = setTimeout(() => { clearSession(); navigate('/login', { replace: true }) }, Math.max(0, expiry - Date.now()))
    return () => clearTimeout(timer)
  }, [valid, navigate])

  if (!valid) { clearSession(); return <Navigate to="/login" replace /> }
  return <Outlet />
}
