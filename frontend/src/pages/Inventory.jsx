import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Pencil, Search } from 'lucide-react'
import BatchModal from '../components/BatchModal'
import StatusBadge from '../components/StatusBadge'
import { fetchAllMedicines, getErrorMessage } from '../services/api'
import { formatDate, number } from '../utils/format'
import { canManageCatalog } from '../services/session'

// There is no "list batches" endpoint, so batches come from GET /api/medicines (all pages).
export default function Inventory() {
  const [medicines, setMedicines] = useState([])
  const [filter, setFilter] = useState('')
  const [modal, setModal] = useState(null)   // { medicine, batch }
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const canEdit = canManageCatalog()   // batch add/correct: ADMIN, PHARMACIST

  const load = () => fetchAllMedicines().then(setMedicines).catch(e => setError(getErrorMessage(e))).finally(() => setLoading(false))
  useEffect(() => { load() }, [])

  const term = filter.trim().toLowerCase()
  const visible = useMemo(() => medicines.filter(m =>
    !term || m.name.toLowerCase().includes(term) || m.batches.some(b => b.batchNumber.toLowerCase().includes(term))), [medicines, term])
  const rows = visible.flatMap(m => m.batches.map(b => ({ medicine: m, batch: b })))

  return <div className="page">
    <div className="page-heading"><div><p className="eyebrow">INVENTORY</p><h1>Batch Management</h1><p className="muted">{canEdit ? 'Add extra stock or correct an existing batch.' : 'View every batch, its stock and expiry date.'}</p></div></div>
    {error && <div className="error-banner">{error}</div>}
    <section className="panel">
      <div className="toolbar"><div className="search-field"><Search size={17}/><input value={filter} onChange={e => setFilter(e.target.value)} placeholder="Filter by medicine or batch number..."/></div><span className="muted">{rows.length} batches</span></div>
      <div className="table-wrap"><table>
        <thead><tr><th>Medicine</th><th>Batch Number</th><th>Quantity</th><th>Expiry Date</th><th>Status</th>{canEdit && <th>Actions</th>}</tr></thead>
        <tbody>
          {rows.map(({ medicine, batch }) => <tr key={batch.id}>
            <td><Link className="row-link" to={`/medicines/${medicine.id}`}><b>{medicine.name}</b></Link></td>
            <td>{batch.batchNumber}</td><td>{number(batch.quantity)}</td><td>{formatDate(batch.expiryDate)}</td>
            <td><StatusBadge status={batch.expired ? 'Expired' : batch.quantity === 0 ? 'Empty' : 'Available'}/></td>
            {canEdit && <td><button className="table-action" title="Correct batch" onClick={() => setModal({ medicine, batch })}><Pencil size={16}/></button></td>}
          </tr>)}
          {!rows.length && <tr><td colSpan={canEdit ? 6 : 5} className="muted">{loading ? 'Loading…' : 'No batches found.'}</td></tr>}
        </tbody>
      </table></div>
    </section>
    {canEdit && <section className="panel" style={{ marginTop: 17 }}>
      <h2 className="section-title">Add stock to a medicine</h2>
      <div className="product-list">{visible.map(m => <div className="product-row" key={m.id}>
        <div className="product-info"><b>{m.name}</b><small>{m.batches.length} batches · {number(m.availableQuantity)} available</small></div>
        <button className="secondary-button small" onClick={() => setModal({ medicine: m, batch: null })}><Plus size={15}/> Add Batch</button>
      </div>)}</div>
    </section>}
    {modal && <BatchModal medicine={modal.medicine} batch={modal.batch} onClose={() => setModal(null)} onSaved={load}/>}
  </div>
}
