import { useEffect, useMemo, useState } from 'react'
import { CheckCircle2, Pencil, Plus, Search, UserCheck, UserX, Users as UsersIcon, ShieldCheck, Clock } from 'lucide-react'
import Modal from '../components/Modal'
import Field from '../components/Field'
import StatCard from '../components/StatCard'
import StatusBadge from '../components/StatusBadge'
import { userApi, getErrorMessage, getFieldErrors } from '../services/api'
import { getUsername, ROLES, ROLE_LABELS } from '../services/session'
import { formatDateTime, number } from '../utils/format'

const roleName = role => ROLE_LABELS[role] || role

// POST /api/users   { username, password, fullName, role }   -> created enabled
function CreateUserModal({ onClose, onSaved }) {
  const [form, setForm] = useState({ fullName: '', username: '', password: '', role: ROLES.CASHIER })
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const set = key => e => setForm({ ...form, [key]: e.target.value })

  const submit = async e => {
    e.preventDefault(); setBusy(true); setError(''); setFieldErrors({})
    try {
      const { data } = await userApi.create({ ...form, username: form.username.trim(), fullName: form.fullName.trim() })
      onSaved(data, 'created'); onClose()
    } catch (err) { setError(getErrorMessage(err)); setFieldErrors(getFieldErrors(err)) } finally { setBusy(false) }
  }
  const fe = fieldErrors
  return <Modal title="Add User" onClose={onClose}>
    <form className="form-grid" onSubmit={submit}>
      {error && <div className="error-banner">{error}</div>}
      <Field label="Full Name" error={fe.fullName}><input required maxLength={100} value={form.fullName} onChange={set('fullName')}/></Field>
      <Field label="Username" error={fe.username}><input required minLength={3} maxLength={50} pattern="[A-Za-z0-9._-]+" title="Letters, numbers, . _ - only" autoComplete="off" value={form.username} onChange={set('username')}/></Field>
      <Field label="Temporary Password (min 8)" error={fe.password}><input required type="password" minLength={8} maxLength={72} autoComplete="new-password" value={form.password} onChange={set('password')}/></Field>
      <Field label="Role" error={fe.role}><select value={form.role} onChange={set('role')}>{Object.values(ROLES).map(r => <option key={r} value={r}>{roleName(r)}</option>)}</select></Field>
      <div className="form-actions">
        <button type="button" className="secondary-button" onClick={onClose}>Cancel</button>
        <button disabled={busy} className="primary-button">{busy ? 'Creating...' : 'Create User'}</button>
      </div>
    </form>
  </Modal>
}

// PUT /api/users/{id}   { role, enabled }
function EditUserModal({ user, onClose, onSaved }) {
  const [role, setRole] = useState(user.role)
  const [enabled, setEnabled] = useState(user.enabled ? 'true' : 'false')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async e => {
    e.preventDefault(); setBusy(true); setError('')
    try {
      const { data } = await userApi.update(user.id, { role, enabled: enabled === 'true' })
      onSaved(data, 'updated'); onClose()
    } catch (err) { setError(getErrorMessage(err)) } finally { setBusy(false) }
  }
  return <Modal title="Update User" onClose={onClose}>
    <form className="form-grid" onSubmit={submit}>
      {error && <div className="error-banner">{error}</div>}
      <p className="muted" style={{ gridColumn: '1/-1' }}>User: <b>{user.fullName || user.username}</b> ({user.username})</p>
      <Field label="Role"><select value={role} onChange={e => setRole(e.target.value)}>{Object.values(ROLES).map(r => <option key={r} value={r}>{roleName(r)}</option>)}</select></Field>
      <Field label="Account Status"><select value={enabled} onChange={e => setEnabled(e.target.value)}><option value="true">Active</option><option value="false">Disabled</option></select></Field>
      <div className="form-actions">
        <button type="button" className="secondary-button" onClick={onClose}>Cancel</button>
        <button disabled={busy} className="primary-button">{busy ? 'Saving...' : 'Save Changes'}</button>
      </div>
    </form>
  </Modal>
}

export default function Users() {
  const me = getUsername()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [term, setTerm] = useState('')
  const [status, setStatus] = useState('all')
  const [modal, setModal] = useState(null)   // { type: 'create' } | { type: 'edit', user }
  const [busyId, setBusyId] = useState(null)

  const load = () => userApi.list().then(r => { setUsers(r.data); setError('') })
    .catch(e => setError(getErrorMessage(e))).finally(() => setLoading(false))
  useEffect(() => { load() }, [])

  const saved = (user, action) => {
    setNotice(`“${user.fullName || user.username}” ${action}.`)
    setUsers(old => old.some(u => u.id === user.id) ? old.map(u => u.id === user.id ? user : u) : [...old, user])
  }

  // One-click enable / disable, keeping the user's role.
  const toggle = async user => {
    setBusyId(user.id); setError(''); setNotice('')
    try {
      const { data } = await userApi.update(user.id, { role: user.role, enabled: !user.enabled })
      saved(data, data.enabled ? 'approved and enabled' : 'disabled')
    } catch (e) { setError(getErrorMessage(e)) } finally { setBusyId(null) }
  }

  const visible = useMemo(() => {
    const t = term.trim().toLowerCase()
    return users.filter(u =>
      (status === 'all' || (status === 'active') === u.enabled) &&
      (!t || u.username.toLowerCase().includes(t) || (u.fullName || '').toLowerCase().includes(t)))
  }, [users, term, status])

  const disabledCount = users.filter(u => !u.enabled).length
  const adminCount = users.filter(u => u.role === ROLES.ADMIN && u.enabled).length

  return <div className="page">
    <div className="page-heading"><div><p className="eyebrow">ADMINISTRATION</p><h1>User Management</h1><p className="muted">Approve new sign-ups, create staff accounts and control who can do what.</p></div>
      <button className="primary-button" onClick={() => setModal({ type: 'create' })}><Plus size={17}/> Add User</button></div>
    {error && <div className="error-banner">{error}</div>}
    {notice && <div className="success-banner"><CheckCircle2 size={18}/> {notice}</div>}
    <div className="stats-grid three">
      <StatCard icon={UsersIcon} label="Total Users" value={number(users.length)} tone="blue"/>
      <StatCard icon={ShieldCheck} label="Active Admins" value={number(adminCount)} tone="teal"/>
      <StatCard icon={Clock} label="Disabled / Awaiting Approval" value={number(disabledCount)} tone={disabledCount ? 'red' : 'purple'} note={disabledCount ? 'New sign-ups start here' : ''}/>
    </div>
    <section className="panel">
      <div className="toolbar">
        <div className="search-field"><Search size={17}/><input value={term} onChange={e => setTerm(e.target.value)} placeholder="Search by name or username..."/></div>
        <select className="filter-select" aria-label="Filter by status" value={status} onChange={e => setStatus(e.target.value)}>
          <option value="all">All accounts</option><option value="active">Active only</option><option value="disabled">Disabled / pending</option>
        </select>
      </div>
      <div className="table-wrap"><table>
        <thead><tr><th>Name</th><th>Username</th><th>Role</th><th>Status</th><th>Created</th><th>Actions</th></tr></thead>
        <tbody>
          {visible.map(u => {
            const isMe = u.username === me
            return <tr key={u.id}>
              <td><b>{u.fullName || '—'}</b>{isMe && <span className="you-tag">You</span>}</td>
              <td>{u.username}</td>
              <td><StatusBadge status={roleName(u.role)}/></td>
              <td><StatusBadge status={u.enabled ? 'Active' : 'Disabled'}/></td>
              <td>{formatDateTime(u.createdAt)}</td>
              <td>
                <button className="table-action" title={isMe ? 'You cannot change your own role or status' : 'Edit role / status'} disabled={isMe} onClick={() => setModal({ type: 'edit', user: u })}><Pencil size={16}/></button>
                <button className={`table-action ${u.enabled ? '' : 'approve'}`} title={isMe ? 'You cannot disable your own account' : u.enabled ? 'Disable account' : 'Approve / enable account'}
                  disabled={isMe || busyId === u.id} onClick={() => toggle(u)}>{u.enabled ? <UserX size={16}/> : <UserCheck size={16}/>}</button>
              </td>
            </tr>
          })}
          {!visible.length && !error && <tr><td colSpan="6" className="muted">{loading ? 'Loading…' : 'No users match.'}</td></tr>}
        </tbody>
      </table></div>
    </section>
    {modal?.type === 'create' && <CreateUserModal onClose={() => setModal(null)} onSaved={saved}/>}
    {modal?.type === 'edit' && <EditUserModal user={modal.user} onClose={() => setModal(null)} onSaved={saved}/>}
  </div>
}
