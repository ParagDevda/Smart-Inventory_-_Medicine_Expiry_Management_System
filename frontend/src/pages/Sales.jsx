import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, ShoppingCart, CheckCircle2, Trash2 } from 'lucide-react'
import { medicineApi, salesApi, getErrorMessage } from '../services/api'
import { formatDateTime, money, number } from '../utils/format'
import { canViewReports } from '../services/session'

const MAX_ITEMS = 100       // SaleRequest: @Size(max = 100)
const MAX_QTY = 10000       // SaleItemRequest: @Max(10000)

export function SalesHistory() {
  return <div className="page">
    <div className="page-heading"><div><p className="eyebrow">TRANSACTIONS</p><h1>Sales</h1><p className="muted">The backend can record sales and report daily totals, but has no endpoint that lists past sales.</p></div></div>
    <section className="panel empty-state"><ShoppingCart size={32}/><b>Sales history API not available</b>
      {canViewReports()
        ? <><span>Use the Daily Sales Report to see revenue and items sold for any date.</span>
            <Link className="primary-button" to="/reports">Open Daily Report</Link></>
        : <><span>Record sales from the New Sale screen. Sales reports are available to pharmacists and admins.</span>
            <Link className="primary-button" to="/sales/new">New Sale</Link></>}</section>
  </div>
}

export function NewSale() {
  const [q, setQ] = useState('')
  const [results, setResults] = useState([])
  const [cart, setCart] = useState([])
  const [receipt, setReceipt] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)

  // Server-side search (backend caps the page size at 100, so the catalogue can't be loaded in one go).
  useEffect(() => {
    let active = true
    const timer = setTimeout(() => {
      medicineApi.list({ search: q.trim(), page: 0, size: 20 })
        .then(r => { if (active) setResults(r.data.content) })
        .catch(e => { if (active) setError(getErrorMessage(e)) })
    }, 250)
    return () => { active = false; clearTimeout(timer) }
  }, [q, reloadKey])

  const limitOf = item => Math.min(item.available, MAX_QTY)
  const add = m => {
    if (!m.availableQuantity) return
    setReceipt(null)
    setCart(old => {
      const found = old.find(x => x.id === m.id)
      if (found) return old.map(x => x.id === m.id ? { ...x, quantity: Math.min(x.quantity + 1, limitOf(x)) } : x)
      if (old.length >= MAX_ITEMS) return old
      return [...old, { id: m.id, name: m.name, unitPrice: Number(m.unitPrice), available: m.availableQuantity, quantity: 1 }]
    })
  }
  const setQty = (id, value) => setCart(old => old.map(x => x.id === id ? { ...x, quantity: Math.max(1, Math.min(Math.floor(Number(value)) || 1, limitOf(x))) } : x))
  const remove = id => setCart(old => old.filter(x => x.id !== id))
  const total = cart.reduce((n, x) => n + x.unitPrice * x.quantity, 0)

  const checkout = async () => {
    setBusy(true); setError('')
    try {
      const { data } = await salesApi.create({ items: cart.map(x => ({ medicineId: x.id, quantity: x.quantity })) })
      setReceipt(data); setCart([])
    } catch (e) { setError(getErrorMessage(e)) }   // 409 INSUFFICIENT_STOCK / STOCK_BUSY, 422 EXPIRED_MEDICINE, 404 …
    finally { setBusy(false); setReloadKey(k => k + 1) }   // refresh stock either way
  }

  return <div className="page">
    <div className="page-heading"><div><p className="eyebrow">TRANSACTIONS</p><h1>New Sale</h1><p className="muted">Stock is taken from the earliest-expiring batches first; expired batches are never sold.</p></div></div>
    {error && <div className="error-banner">{error}</div>}
    {receipt && <section className="panel receipt">
      <div className="success-banner"><CheckCircle2 size={18}/> Sale #{receipt.id} recorded · {formatDateTime(receipt.soldAt)}</div>
      <div className="table-wrap"><table>
        <thead><tr><th>Medicine</th><th>Batch</th><th>Qty</th><th>Unit Price</th><th>Line Total</th></tr></thead>
        <tbody>{receipt.lines.map((l, i) => <tr key={i}><td><b>{l.medicineName}</b></td><td>{l.batchNumber}</td><td>{l.quantity}</td><td>{money(l.unitPrice)}</td><td>{money(l.lineTotal)}</td></tr>)}</tbody>
      </table></div>
      <div className="bill-total"><span>Total charged</span><strong>{money(receipt.totalAmount)}</strong></div>
      <button className="secondary-button" onClick={() => setReceipt(null)}>Dismiss</button>
    </section>}
    <div className="pos-grid">
      <section className="panel">
        <div className="panel-head"><h2>Select Medicines</h2></div>
        <div className="search-field full"><Search size={17}/><input value={q} onChange={e => setQ(e.target.value)} placeholder="Search medicine..."/></div>
        <div className="product-list">
          {results.map(m => <div className="product-row" key={m.id}>
            <div className="product-icon">✚</div>
            <div className="product-info"><b>{m.name}</b><small>{money(m.unitPrice)} · {m.availableQuantity ? `${number(m.availableQuantity)} in stock` : 'No sellable stock'}</small></div>
            <button className="secondary-button small" disabled={!m.availableQuantity} onClick={() => add(m)}>Add</button>
          </div>)}
          {!results.length && <p className="muted">No matching medicines.</p>}
        </div>
      </section>
      <section className="panel cart-panel">
        <div className="panel-head"><h2><ShoppingCart size={19}/> Current Bill</h2><span className="muted">{cart.length} medicines</span></div>
        {!cart.length ? <div className="empty-state"><ShoppingCart size={34}/><b>Your cart is empty</b><span>Add medicines to begin a sale.</span></div>
          : cart.map(x => <div className="cart-row" key={x.id}>
              <div><b>{x.name}</b><small>{money(x.unitPrice)} each · max {number(limitOf(x))}</small></div>
              <input aria-label="Quantity" type="number" min="1" max={limitOf(x)} value={x.quantity} onChange={e => setQty(x.id, e.target.value)}/>
              <b>{money(x.unitPrice * x.quantity)}<button className="table-action" title="Remove" onClick={() => remove(x.id)}><Trash2 size={13}/></button></b>
            </div>)}
        <div className="bill-total"><span>Estimated Total</span><strong>{money(total)}</strong></div>
        <button className="primary-button checkout" disabled={!cart.length || busy} onClick={checkout}>{busy ? 'Recording sale...' : 'Record Sale'}</button>
        <p className="tiny-note">The server re-checks stock and expiry and returns the final bill.</p>
      </section>
    </div>
  </div>
}
