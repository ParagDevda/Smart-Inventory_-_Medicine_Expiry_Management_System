import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Bell, Search, ChevronDown } from 'lucide-react'
import { medicineApi } from '../services/api'
import { getUsername } from '../services/session'

export default function Header() {
  const navigate = useNavigate()
  const location = useLocation()
  const [query, setQuery] = useState('')
  const [counts, setCounts] = useState({ low: 0, expiring: 0 })
  const username = getUsername()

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

  const search = e => {
    e.preventDefault()
    navigate(`/medicines${query.trim() ? `?search=${encodeURIComponent(query.trim())}` : ''}`)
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
      <div className="profile"><div className="avatar">{username[0]?.toUpperCase()}</div><div><b>{username}</b><small>Administrator</small></div><ChevronDown size={16}/></div>
    </div>
  </header>
}
