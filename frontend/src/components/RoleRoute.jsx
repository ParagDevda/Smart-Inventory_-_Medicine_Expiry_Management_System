import { Link, Outlet } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'
import { hasRole } from '../services/session'

/** Renders the nested routes only for the given roles (the backend enforces the same rules; this just avoids dead screens). */
export default function RoleRoute({ roles }) {
  if (hasRole(...roles)) return <Outlet />
  return <div className="page">
    <section className="panel empty-state">
      <ShieldAlert size={34}/><b>Access denied</b>
      <span>Your role does not have permission to open this page.</span>
      <Link className="primary-button" to="/">Back to dashboard</Link>
    </section>
  </div>
}
