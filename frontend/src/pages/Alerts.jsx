import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react'
import StatusBadge from '../components/StatusBadge'
import BatchModal from '../components/BatchModal'
import { medicineApi, fetchAllMedicines, getErrorMessage } from '../services/api'
import { formatDate, number } from '../utils/format'

function Heading({ title, subtitle }) {
  return <div className="page-heading"><div><p className="eyebrow">INVENTORY CONTROL</p><h1>{title}</h1><p className="muted">{subtitle}</p></div></div>
}

// GET /api/medicines/low-stock -> [{ id, name, reorderLevel, availableQuantity }]
export function LowStock() {
  const [rows, setRows] = useState([])
  const [restock, setRestock] = useState(null)
  const [error, setError] = useState('')
  const [loaded, setLoaded] = useState(false)
  const load = () => medicineApi.lowStock().then(r => setRows(r.data)).catch(e => setError(getErrorMessage(e))).finally(() => setLoaded(true))
  useEffect(() => { load() }, [])

  return <div className="page">
    <Heading title="Low Stock Alerts" subtitle="Medicines whose non-expired stock is at or below their reorder level."/>
    {error && <div className="error-banner">{error}</div>}
    <section className="panel"><div className="table-wrap"><table>
      <thead><tr><th>Medicine</th><th>Available Stock</th><th>Reorder Level</th><th>Shortfall</th><th>Status</th><th>Action</th></tr></thead>
      <tbody>
        {rows.map(m => <tr key={m.id}>
          <td><Link className="row-link" to={`/medicines/${m.id}`}><b>{m.name}</b></Link></td>
          <td className="danger-text">{number(m.availableQuantity)}</td>
          <td>{number(m.reorderLevel)}</td>
          <td>{number(Math.max(0, m.reorderLevel - m.availableQuantity))}</td>
          <td><StatusBadge status={m.availableQuantity === 0 ? 'Out of Stock' : 'Low Stock'}/></td>
          <td><button className="secondary-button small" onClick={() => setRestock({ id: m.id, name: m.name })}><Plus size={14}/> Restock</button></td>
        </tr>)}
        {!rows.length && !error && <tr><td colSpan="6" className="muted">{loaded ? 'No low-stock medicines. 🎉' : 'Loading…'}</td></tr>}
      </tbody>
    </table></div></section>
    {restock && <BatchModal medicine={restock} onClose={() => setRestock(null)} onSaved={load}/>}
  </div>
}

// GET /api/medicines/expiring?days=N only returns batches that have NOT expired yet,
// so already-expired stock is derived from the medicine list (batch.expired && quantity > 0).
export function Expiry() {
  const [rows, setRows] = useState([])
  const [expired, setExpired] = useState([])
  const [days, setDays] = useState(30)
  const [error, setError] = useState('')
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    setLoaded(false)
    medicineApi.expiring(days).then(r => { setRows(r.data); setError('') }).catch(e => setError(getErrorMessage(e))).finally(() => setLoaded(true))
  }, [days])

  useEffect(() => {
    fetchAllMedicines().then(all => setExpired(all.flatMap(m =>
      m.batches.filter(b => b.expired && b.quantity > 0).map(b => ({ medicineId: m.id, medicineName: m.name, ...b }))
    ))).catch(e => setError(getErrorMessage(e)))
  }, [])

  return <div className="page">
    <Heading title="Expiry Management" subtitle="Batches with stock that expire soon, and stock that has already expired."/>
    {error && <div className="error-banner">{error}</div>}
    <section className="panel">
      <div className="toolbar"><span className="muted">Show batches expiring within</span>
        <select value={days} onChange={e => setDays(Number(e.target.value))}>{[7, 15, 30, 60, 90, 180, 365].map(d => <option key={d} value={d}>{d} days</option>)}</select></div>
      <div className="table-wrap"><table>
        <thead><tr><th>Medicine</th><th>Batch</th><th>Stock</th><th>Expiry Date</th><th>Days Left</th><th>Status</th></tr></thead>
        <tbody>
          {rows.map(b => <tr key={b.batchId}>
            <td><Link className="row-link" to={`/medicines/${b.medicineId}`}><b>{b.medicineName}</b></Link></td>
            <td>{b.batchNumber}</td><td>{number(b.quantity)}</td><td>{formatDate(b.expiryDate)}</td>
            <td className={b.daysLeft <= 7 ? 'danger-text' : ''}>{b.daysLeft === 0 ? 'Today' : `${b.daysLeft} d`}</td>
            <td><StatusBadge status="Expiring Soon"/></td>
          </tr>)}
          {!rows.length && !error && <tr><td colSpan="6" className="muted">{loaded ? 'No batches expiring in this period.' : 'Loading…'}</td></tr>}
        </tbody>
      </table></div>
    </section>
    <section className="panel" style={{ marginTop: 17 }}>
      <div className="panel-head"><h2>Expired stock still on the shelf</h2><span className="muted">Cannot be sold — remove or correct these batches</span></div>
      <div className="table-wrap"><table>
        <thead><tr><th>Medicine</th><th>Batch</th><th>Quantity</th><th>Expired On</th><th>Status</th></tr></thead>
        <tbody>
          {expired.map(b => <tr key={b.id}>
            <td><Link className="row-link" to={`/medicines/${b.medicineId}`}><b>{b.medicineName}</b></Link></td>
            <td>{b.batchNumber}</td><td>{number(b.quantity)}</td><td>{formatDate(b.expiryDate)}</td><td><StatusBadge status="Expired"/></td>
          </tr>)}
          {!expired.length && <tr><td colSpan="5" className="muted">No expired batches hold stock.</td></tr>}
        </tbody>
      </table></div>
    </section>
  </div>
}
