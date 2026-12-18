import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Pencil, Plus } from 'lucide-react'
import MedicineModal from '../components/MedicineModal'
import BatchModal from '../components/BatchModal'
import StatCard from '../components/StatCard'
import StatusBadge from '../components/StatusBadge'
import { Pill, Boxes, IndianRupee, AlertTriangle } from 'lucide-react'
import { medicineApi, getErrorMessage } from '../services/api'
import { formatDate, money, number } from '../utils/format'
import { canManageCatalog } from '../services/session'

// Uses GET /api/medicines/{id}; every edit endpoint returns the refreshed MedicineResponse.
export default function MedicineDetail() {
  const { id } = useParams()
  const [medicine, setMedicine] = useState(null)
  const [error, setError] = useState('')
  const canEdit = canManageCatalog()
  const [modal, setModal] = useState(null)   // { type: 'medicine' } | { type: 'batch', batch }

  useEffect(() => {
    let active = true
    setMedicine(null); setError('')
    medicineApi.get(id).then(r => { if (active) setMedicine(r.data) }).catch(e => { if (active) setError(getErrorMessage(e)) })
    return () => { active = false }
  }, [id])

  if (error) return <div className="page"><div className="error-banner">{error}</div><Link to="/medicines" className="secondary-button"><ArrowLeft size={15}/> Back to medicines</Link></div>
  if (!medicine) return <div className="page"><p className="muted">Loading…</p></div>

  const low = medicine.availableQuantity <= medicine.reorderLevel
  return <div className="page">
    <div className="page-heading">
      <div><p className="eyebrow"><Link to="/medicines" className="crumb">MEDICINES</Link> / DETAIL</p><h1>{medicine.name}</h1><p className="muted">{medicine.manufacturer}{medicine.category ? ` · ${medicine.category}` : ''}</p></div>
      {canEdit && <div style={{ display: 'flex', gap: 9 }}>
        <button className="secondary-button" onClick={() => setModal({ type: 'medicine' })}><Pencil size={15}/> Edit details</button>
        <button className="primary-button" onClick={() => setModal({ type: 'batch', batch: null })}><Plus size={16}/> Add Batch</button>
      </div>}
    </div>
    <div className="stats-grid">
      <StatCard icon={Pill} label="Medicine ID" value={`#${medicine.id}`} tone="blue"/>
      <StatCard icon={Boxes} label="Available (non-expired)" value={number(medicine.availableQuantity)} tone="teal"/>
      <StatCard icon={AlertTriangle} label="Reorder Level" value={number(medicine.reorderLevel)} tone={low ? 'red' : 'blue'} note={low ? 'Stock is at or below this level' : ''}/>
      <StatCard icon={IndianRupee} label="Unit Price" value={money(medicine.unitPrice)} tone="purple"/>
    </div>
    <section className="panel">
      <div className="panel-head"><h2>Batches</h2><span className="muted">Sold earliest-expiry first</span></div>
      <div className="table-wrap"><table>
        <thead><tr><th>Batch Number</th><th>Quantity</th><th>Expiry Date</th><th>Status</th>{canEdit && <th>Actions</th>}</tr></thead>
        <tbody>
          {medicine.batches.map(b => <tr key={b.id}>
            <td><b>{b.batchNumber}</b></td><td>{number(b.quantity)}</td><td>{formatDate(b.expiryDate)}</td>
            <td><StatusBadge status={b.expired ? 'Expired' : b.quantity === 0 ? 'Empty' : 'Available'}/></td>
            {canEdit && <td><button className="table-action" title="Correct batch" onClick={() => setModal({ type: 'batch', batch: b })}><Pencil size={16}/></button></td>}
          </tr>)}
          {!medicine.batches.length && <tr><td colSpan={canEdit ? 5 : 4} className="muted">No batches yet.</td></tr>}
        </tbody>
      </table></div>
    </section>
    {modal?.type === 'medicine' && <MedicineModal medicine={medicine} onClose={() => setModal(null)} onSaved={setMedicine}/>}
    {modal?.type === 'batch' && <BatchModal medicine={medicine} batch={modal.batch} onClose={() => setModal(null)} onSaved={setMedicine}/>}
  </div>
}
