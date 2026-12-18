import { NavLink, useNavigate } from 'react-router-dom'
import { canManageUsers, canViewReports, clearSession } from '../services/session'
import {
  Activity, AlertTriangle, BarChart3, Boxes, CalendarClock, ClipboardList,
  LayoutDashboard, LogOut, Pill, ShoppingCart, Users
} from 'lucide-react'

const groups = [
  { title: 'WORKSPACE', links: [
    ['/', 'Dashboard', LayoutDashboard],
    ['/medicines', 'Medicines', Pill],
    ['/batches', 'Batch Management', Boxes],
    ['/low-stock', 'Low Stock Alerts', AlertTriangle],
    ['/expiry', 'Expiry Management', CalendarClock]
  ]},
  { title: 'TRANSACTIONS', links: [
    ['/sales/new', 'New Sale', ShoppingCart],
    ['/sales', 'Sales History', ClipboardList],
    ['/reports', 'Reports', BarChart3, canViewReports]
  ]},
  { title: 'ADMINISTRATION', visible: canManageUsers, links: [
    ['/users', 'User Management', Users, canManageUsers]
  ]}
]

export default function Sidebar() {
  const navigate = useNavigate()
  return <aside className="sidebar">
    <div className="brand"><div className="brand-mark"><Pill size={28}/><Activity size={23}/></div><div><strong>MediStock</strong><span>Smart Pharmacy</span></div></div>
    <nav>{groups.filter(group => !group.visible || group.visible()).map(group => <div className="nav-group" key={group.title}>
      <small>{group.title}</small>
      {group.links.filter(([, , , allowed]) => !allowed || allowed()).map(([to, label, Icon]) => <NavLink end={to === '/'} to={to} key={to} className={({isActive}) => `nav-link ${isActive ? 'active' : ''}`}><Icon size={18}/><span>{label}</span></NavLink>)}
    </div>)}</nav>
    <div className="sidebar-bottom"><div className="care-card"><div className="care-icon">✚</div><b>Healthy Community</b><span>Our Priority</span><div className="pulse-line">﹏﹏﹏﹏﹏</div></div><button className="nav-link logout" onClick={() => { clearSession(); navigate('/login', { replace: true }) }}><LogOut size={18}/>Logout</button></div>
  </aside>
}
