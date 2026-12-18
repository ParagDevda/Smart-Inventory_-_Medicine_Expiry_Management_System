import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Bell, Search, ChevronDown, LogOut } from 'lucide-react'
import { medicineApi } from '../services/api'
import { clearSession, getDisplayName, getRoleLabel } from '../services/session'

export default function Header() {
  const navigate = useNavigate()
  const location = useLocation()
  const profileRef = useRef(null)
  const [query, setQuery] = useState('')
  const [counts, setCounts] = useState({ low: 0, expiring: 0 })
  const [profileOpen, setProfileOpen] = useState(false)
  const username = getDisplayName()
  const roleLabel = getRoleLabel()

  // Real alert counts (replaces the hard-coded "3"). Refreshed on every navigation.
  useEffect(() => {
    let active = true
    Promise.allSettled([medicineApi.lowStock(), medicineApi.expiring(30)]).then(([low, exp]) => {
      if (!active) return
      setCounts({
        low: low.status === 'fulfilled' ? low.value.data.length : 0,
        expiring: exp.status === 'fulfilled' ? exp.value.data.length : 0
      })
    })
    return () => { active = false }
  }, [location.pathname])

  useEffect(() => {
    if (!profileOpen) return
    const closeOnOutsideClick = event => {
      if (!profileRef.current?.contains(event.target)) setProfileOpen(false)
    }
    const closeOnEscape = event => {
      if (event.key === 'Escape') setProfileOpen(false)
    }
    document.addEventListener('pointerdown', closeOnOutsideClick)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [profileOpen])

  const search = e => {
    e.preventDefault()
    navigate(`/medicines${query.trim() ? `?search=${encodeURIComponent(query.trim())}` : ''}`)
  }
  const logout = () => {
    clearSession()
    navigate('/login', { replace: true })
  }
  const total = counts.low + counts.expiring

  return <header className="topbar">
    <form className="global-search" onSubmit={search}>
      <Search size={19}/>
      <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search medicines… (press Enter)" />
    </form>
    <div className="top-actions">
      <button className="icon-button notification" aria-label="Alerts"
        title={`${counts.low} low-stock, ${counts.expiring} expiring within 30 days`}
        onClick={() => navigate(counts.low ? '/low-stock' : '/expiry')}>
        <Bell size={20}/>{total > 0 && <i>{total}</i>}
      </button>
      <div className="profile-menu" ref={profileRef}>
        <button className="profile" type="button" aria-haspopup="menu" aria-expanded={profileOpen}
          aria-controls="profile-dropdown" onClick={() => setProfileOpen(open => !open)}>
          <div className="avatar">{username[0]?.toUpperCase()}</div>
          <div><b>{username}</b><small>{roleLabel}</small></div>
          <ChevronDown size={16}/>
        </button>
        {profileOpen && <div className="profile-dropdown" id="profile-dropdown" role="menu">
          <div className="profile-dropdown-user">
            <div className="avatar">{username[0]?.toUpperCase()}</div>
            <div><b>{username}</b><small>{roleLabel}</small></div>
          </div>
          <button className="profile-logout" type="button" role="menuitem" onClick={logout}>
            <LogOut size={17}/>Logout
          </button>
        </div>}
      </div>
    </div>
  </header>
}
