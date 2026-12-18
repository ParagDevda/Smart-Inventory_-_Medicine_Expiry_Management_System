import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { CheckCircle2, Pill, UserPlus } from 'lucide-react'
import { authApi, getErrorMessage, getFieldErrors } from '../services/api'
import { isSessionValid } from '../services/session'

// POST /api/auth/register  { username, password, fullName }
// POST /api/auth/register { username, password, fullName, role }
// `role` is required and must be PHARMACIST or CASHIER (400 BAD_REQUEST otherwise). The account is always created DISABLED;
// an admin reviews the requested role and enables it before the first login.
const ROLE_LABELS_SHORT = { PHARMACIST: 'Pharmacist', CASHIER: 'Cashier' }

export default function Register() {
  const [form, setForm] = useState({ fullName: '', username: '', password: '', confirm: '', role: '' })
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState('')
  if (isSessionValid()) return <Navigate to="/" replace />

  const set = key => e => setForm({ ...form, [key]: e.target.value })

  const submit = async e => {
    e.preventDefault(); setError(''); setFieldErrors({})
    const errs = {}
    if (!form.fullName.trim()) errs.fullName = 'Full name is required'
    if (form.username.trim().length < 3) errs.username = 'At least 3 characters'
    else if (!/^[A-Za-z0-9._-]+$/.test(form.username.trim())) errs.username = 'Use letters, numbers, . _ - only'
    if (!form.role) errs.role = 'Please select a role'
    if (form.password.length < 8) errs.password = 'At least 8 characters'
    if (form.confirm !== form.password) errs.confirm = 'Passwords do not match'
    if (Object.keys(errs).length) { setFieldErrors(errs); return }
    setBusy(true)
    try {
      const { data } = await authApi.register({ username: form.username.trim(), password: form.password, fullName: form.fullName.trim(), role: form.role })
      // The backend message names the role by its enum value (e.g. PHARMACIST); show the friendly label instead.
      const fallback = 'Registration received. An admin must approve your account before you can log in.'
      setDone((data?.message || fallback).replace(form.role, ROLE_LABELS_SHORT[form.role] || form.role))
    } catch (err) { setError(getErrorMessage(err)); setFieldErrors(getFieldErrors(err)) } finally { setBusy(false) }
  }

  const fe = fieldErrors
  return <div className="login-screen">
    <div className="login-art"><div className="login-brand"><Pill size={34}/><span>MediStock</span></div><h1>Join your pharmacy team.</h1><p>Request an account and an administrator will review and activate it for you.</p><div className="login-decoration">✚</div></div>
    <div className="login-form-wrap">
      {done ? <div className="login-form">
        <div className="login-icon"><CheckCircle2 size={26}/></div><p className="eyebrow">REQUEST SENT</p><h2>Awaiting approval</h2>
        <p className="muted">{done}</p>
        <Link className="primary-button login-submit" to="/login">Back to Sign In</Link>
      </div> : <form className="login-form" onSubmit={submit} noValidate>
        <div className="login-icon"><UserPlus size={26}/></div><p className="eyebrow">NEW ACCOUNT</p><h2>Create account</h2><p className="muted">Choose the role you need. An admin reviews and approves every request before you can sign in.</p>
        <label>Full name<input autoComplete="name" maxLength={100} value={form.fullName} onChange={set('fullName')} placeholder="Your full name"/>{fe.fullName && <span className="field-error">{fe.fullName}</span>}</label>
        <label>Username<input autoComplete="username" maxLength={50} value={form.username} onChange={set('username')} placeholder="Letters, numbers, . _ -"/>{fe.username && <span className="field-error">{fe.username}</span>}</label>
        <label>Role
          <select value={form.role} onChange={set('role')} required>
            <option value="" disabled>Select a role…</option>
            <option value="CASHIER">Cashier – record sales, view stock</option>
            <option value="PHARMACIST">Pharmacist – manage medicines, batches, reports</option>
          </select>
          {fe.role && <span className="field-error">{fe.role}</span>}
        </label>
        <label>Password<input autoComplete="new-password" type="password" maxLength={72} value={form.password} onChange={set('password')} placeholder="At least 8 characters"/>{fe.password && <span className="field-error">{fe.password}</span>}</label>
        <label>Confirm password<input autoComplete="new-password" type="password" maxLength={72} value={form.confirm} onChange={set('confirm')} placeholder="Re-enter password"/>{fe.confirm && <span className="field-error">{fe.confirm}</span>}</label>
        {error && <p className="error-text">{error}</p>}
        <button disabled={busy} className="primary-button login-submit">{busy ? 'Submitting...' : 'Request Account'}</button>
        <p className="tiny-note">Already approved? <Link to="/login">Sign in</Link></p>
      </form>}
    </div>
  </div>
}
