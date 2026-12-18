import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Pill, ShieldCheck } from 'lucide-react'
import { authApi, getErrorMessage } from '../services/api'
import { isSessionValid, saveSession } from '../services/session'

export default function Login() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()
  if (isSessionValid()) return <Navigate to="/" replace />

  const submit = async e => {
    e.preventDefault(); setError('')
    if (!username.trim() || !password) { setError('Enter your username and password.'); return }
    setBusy(true)
    try {
      const { data } = await authApi.login({ username: username.trim(), password })   // -> { token, expiresAt, username, fullName, role }
      saveSession(data)
      navigate('/', { replace: true })
    } catch (err) { setError(getErrorMessage(err)) } finally { setBusy(false) }
  }

  return <div className="login-screen">
    <div className="login-art"><div className="login-brand"><Pill size={34}/><span>MediStock</span></div><h1>Smarter inventory.<br/>Healthier communities.</h1><p>One secure workspace to manage medicines, batches, stock, sales and expiry alerts.</p><div className="login-decoration">✚</div></div>
    <div className="login-form-wrap"><form className="login-form" onSubmit={submit}>
      <div className="login-icon"><Pill size={26}/></div><p className="eyebrow">WELCOME BACK</p><h2>Sign In</h2><p className="muted">Sign in to manage your pharmacy.</p>
      <label>Username<input autoComplete="username" value={username} onChange={e => setUsername(e.target.value)} placeholder="Enter your username"/></label>
      <label>Password<input autoComplete="current-password" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter password"/></label>
      {error && <p className="error-text">{error}</p>}
      <button disabled={busy} className="primary-button login-submit">{busy ? 'Signing in...' : 'Sign In'}</button>
      <p className="tiny-note">New here? <Link to="/register">Request an account</Link></p>
      <div className="secure-note"><ShieldCheck size={15}/> JWT-secured, role-based access</div>
    </form></div>
  </div>
}
