import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Pill, Boxes, IndianRupee, AlertTriangle, ArrowRight, CalendarClock } from 'lucide-react'
import StatCard from '../components/StatCard'
import StatusBadge from '../components/StatusBadge'
import { fetchAllMedicines, medicineApi, reportApi, getErrorMessage } from '../services/api'
import { canViewReports, getDisplayName } from '../services/session'
import { formatDate, money, number } from '../utils/format'

export default function Dashboard() {
  const [medicines, setMedicines] = useState([])
  const [low, setLow] = useState([])
  const [expiring, setExpiring] = useState([])
  const [report, setReport] = useState(null)
  const [errors, setErrors] = useState([])
  const showSales = canViewReports()   // the daily-sales report is ADMIN/PHARMACIST only on the backend

  useEffect(() => {
    Promise.allSettled([fetchAllMedicines(), medicineApi.lowStock(), medicineApi.expiring(30), showSales ? reportApi.dailySales() : Promise.resolve(null)]).then(([all, l, e, r]) => {
      const errs = []
      if (all.status === 'fulfilled') setMedicines(all.value); else errs.push(getErrorMessage(all.reason))
      if (l.status === 'fulfilled') setLow(l.value.data); else errs.push(getErrorMessage(l.reason))
      if (e.status === 'fulfilled') setExpiring(e.value.data); else errs.push(getErrorMessage(e.reason))
      if (r.status === 'fulfilled') setReport(r.value?.data ?? null); else errs.push(getErrorMessage(r.reason))
      setErrors([...new Set(errs)])
    })
  }, [showSales])

  const totalStock = medicines.reduce((n, m) => n + m.availableQuantity, 0)
  const expiredBatches = medicines.flatMap(m => m.batches).filter(b => b.expired && b.quantity > 0).length

  return <div className="page">
    <div className="page-heading"><div><p className="eyebrow">OVERVIEW</p><h1>Welcome, {getDisplayName()}!</h1><p className="muted">Live overview of your pharmacy.</p></div>
      <div className="date-chip">{new Date().toLocaleDateString('en-IN', { weekday: 'long', day: '2-digit', month: 'short', year: 'numeric' })}</div></div>
    {errors.map(e => <div className="error-banner" key={e}>{e}</div>)}
    <div className="stats-grid">
      <StatCard icon={Pill} label="Total Medicines" value={number(medicines.length)} tone="blue"/>
      <StatCard icon={Boxes} label="Available Stock (units)" value={number(totalStock)} tone="teal" note={expiredBatches ? `${expiredBatches} expired batch(es) excluded` : ''}/>
      {showSales
        ? <StatCard icon={IndianRupee} label="Today's Sales" value={money(report?.totalRevenue)} tone="purple" note={report ? `${report.saleCount} sales · ${report.unitsSold} units` : ''}/>
        : <StatCard icon={CalendarClock} label="Expiring (30 days)" value={number(expiring.length)} tone="purple"/>}
      <StatCard icon={AlertTriangle} label="Low Stock Items" value={number(low.length)} tone="red"/>
    </div>
    <div className="dashboard-grid">
      <section className="panel"><div className="panel-head"><h2>Low Stock Medicines</h2><Link to="/low-stock">View all <ArrowRight size={14}/></Link></div>
        <div className="table-wrap"><table><thead><tr><th>Medicine</th><th>Available</th><th>Reorder Level</th><th>Status</th></tr></thead><tbody>
          {low.slice(0, 6).map(m => <tr key={m.id}><td><Link className="row-link" to={`/medicines/${m.id}`}><b>{m.name}</b></Link></td><td className="danger-text">{number(m.availableQuantity)}</td><td>{number(m.reorderLevel)}</td><td><StatusBadge status={m.availableQuantity === 0 ? 'Out of Stock' : 'Low Stock'}/></td></tr>)}
          {!low.length && <tr><td colSpan="4" className="muted">No low-stock alerts.</td></tr>}
        </tbody></table></div></section>
      <section className="panel"><div className="panel-head"><h2>Expiring Batches (30 days)</h2><Link to="/expiry">View all <ArrowRight size={14}/></Link></div>
        <div className="alert-list">
          {expiring.slice(0, 6).map(b => <div className="alert-row" key={b.batchId}><div className="alert-symbol">◷</div>
            <div className="alert-info"><b>{b.medicineName}</b><span>Batch {b.batchNumber} · {formatDate(b.expiryDate)} · {b.quantity} units</span></div>
            <StatusBadge status={b.daysLeft === 0 ? 'Expires Today' : `${b.daysLeft} d left`}/></div>)}
          {!expiring.length && <p className="muted">No batches expiring within 30 days.</p>}
        </div></section>
      {showSales && <section className="panel"><div className="panel-head"><h2>Today's Top Items</h2><Link to="/reports">Full report <ArrowRight size={14}/></Link></div>
        <div className="alert-list">
          {(report?.items || []).slice(0, 5).map(i => <div className="alert-row" key={i.medicineId}><div className="alert-info"><b>{i.medicineName}</b><span>{number(i.quantity)} units</span></div><b>{money(i.amount)}</b></div>)}
          {!report?.items.length && <p className="muted">No sales recorded today.</p>}
        </div></section>}
    </div>
  </div>
}
