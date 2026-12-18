import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Plus, Search, Pencil, Eye, CheckCircle2 } from 'lucide-react'
import MedicineModal from '../components/MedicineModal'
import StatusBadge from '../components/StatusBadge'
import { medicineApi, getErrorMessage } from '../services/api'
import { money, number } from '../utils/format'
import { canManageCatalog } from '../services/session'

const PAGE_SIZE = 10

export default function Medicines() {
  const [params] = useSearchParams()
  const [query, setQuery] = useState(params.get('search') || '')
  const [page, setPage] = useState(0)
  const [data, setData] = useState({ content: [], totalElements: 0, totalPages: 0 })
  const [modal, setModal] = useState(null)       // { medicine } — medicine is null when creating
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const canEdit = canManageCatalog()   // POST/PUT /api/medicines: ADMIN, PHARMACIST

  // The header search box navigates here with ?search=
  useEffect(() => { setQuery(params.get('search') || ''); setPage(0) }, [params])

  useEffect(() => {
    let active = true
    const timer = setTimeout(async () => {
      try {
        const { data } = await medicineApi.list({ search: query.trim(), page, size: PAGE_SIZE })
        if (active) { setData(data); setError('') }
      } catch (e) { if (active) setError(getErrorMessage(e)) }
    }, 250)
    return () => { active = false; clearTimeout(timer) }
  }, [query, page, reloadKey])

  const saved = m => { setNotice(`“${m.name}” saved.`); setReloadKey(k => k + 1) }

  return <div className="page">
    <div className="page-heading"><div><p className="eyebrow">INVENTORY</p><h1>Medicine Management</h1><p className="muted">{canEdit ? 'Add medicines with their first batch, search and update catalogue details.' : 'Search the medicine catalogue and check stock.'}</p></div>
      {canEdit && <button className="primary-button" onClick={() => setModal({ medicine: null })}><Plus size={17}/> Add Medicine</button>}</div>
    {error && <div className="error-banner">{error}</div>}
    {notice && <div className="success-banner"><CheckCircle2 size={18}/> {notice}</div>}
    <section className="panel">
      <div className="toolbar">
        <div className="search-field"><Search size={17}/><input value={query} onChange={e => { setQuery(e.target.value); setPage(0) }} placeholder="Search medicine by name..."/></div>
        <span className="muted">{number(data.totalElements)} medicines</span>
      </div>
      <div className="table-wrap"><table>
        <thead><tr><th>Medicine</th><th>Manufacturer</th><th>Category</th><th>Available Stock</th><th>Reorder Level</th><th>Unit Price</th><th>Actions</th></tr></thead>
        <tbody>
          {data.content.map(m => <tr key={m.id}>
            <td><Link className="row-link" to={`/medicines/${m.id}`}><b>{m.name}</b></Link></td>
            <td>{m.manufacturer}</td>
            <td>{m.category || '—'}</td>
            <td>{number(m.availableQuantity)} {m.availableQuantity <= m.reorderLevel && <StatusBadge status={m.availableQuantity === 0 ? 'Out of Stock' : 'Low Stock'}/>}</td>
            <td>{number(m.reorderLevel)}</td>
            <td>{money(m.unitPrice)}</td>
            <td><Link className="table-action" title="View batches" to={`/medicines/${m.id}`}><Eye size={16}/></Link>
              {canEdit && <button className="table-action" title="Edit" onClick={() => setModal({ medicine: m })}><Pencil size={16}/></button>}</td>
          </tr>)}
          {!data.content.length && !error && <tr><td colSpan="7" className="muted">No medicines found.</td></tr>}
        </tbody>
      </table></div>
      <div className="toolbar" style={{ marginTop: 17, marginBottom: 0 }}>
        <button className="secondary-button" disabled={page === 0} onClick={() => setPage(p => p - 1)}>Previous</button>
        <span className="muted">Page {page + 1} of {Math.max(data.totalPages, 1)}</span>
        <button className="secondary-button" disabled={page + 1 >= data.totalPages} onClick={() => setPage(p => p + 1)}>Next</button>
      </div>
    </section>
    {modal && <MedicineModal medicine={modal.medicine} onClose={() => setModal(null)} onSaved={saved}/>}
  </div>
}
