import { useState } from 'react'
import Modal from './Modal'
import Field from './Field'
import { medicineApi, getErrorMessage, getFieldErrors } from '../services/api'
import { todayLocal } from '../utils/format'

// Create  -> POST /api/medicines  (medicine + first batch)
// Edit    -> PUT  /api/medicines/{id}  (medicine details only)
export default function MedicineModal({ medicine = null, onClose, onSaved }) {
  const editing = Boolean(medicine)
  const [form, setForm] = useState({
    name: medicine?.name ?? '',
    manufacturer: medicine?.manufacturer ?? '',
    category: medicine?.category ?? '',
    unitPrice: medicine?.unitPrice ?? '',
    reorderLevel: medicine?.reorderLevel ?? '',
    batchNumber: '', quantity: '', expiryDate: ''
  })
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const set = key => e => setForm({ ...form, [key]: e.target.value })

  const submit = async e => {
    e.preventDefault()
    setBusy(true); setError(''); setFieldErrors({})
    const details = {
      name: form.name.trim(),
      manufacturer: form.manufacturer.trim(),
      category: form.category.trim() || null,
      unitPrice: Number(form.unitPrice),
      reorderLevel: Number(form.reorderLevel)
    }
    try {
      const { data } = editing
        ? await medicineApi.update(medicine.id, details)
        : await medicineApi.create({
            ...details,
            batch: { batchNumber: form.batchNumber.trim(), quantity: Number(form.quantity), expiryDate: form.expiryDate }
          })
      onSaved(data)
      onClose()
    } catch (err) {
      setError(getErrorMessage(err)); setFieldErrors(getFieldErrors(err))
    } finally { setBusy(false) }
  }

  const fe = fieldErrors
  return <Modal title={editing ? 'Update Medicine' : 'Add Medicine + First Batch'} onClose={onClose}>
    <form className="form-grid" onSubmit={submit}>
      {error && <div className="error-banner">{error}</div>}
      <Field label="Medicine Name" error={fe.name}><input required maxLength={150} value={form.name} onChange={set('name')}/></Field>
      <Field label="Manufacturer" error={fe.manufacturer}><input required maxLength={150} value={form.manufacturer} onChange={set('manufacturer')}/></Field>
      <Field label="Category (optional)" error={fe.category}><input maxLength={80} value={form.category} onChange={set('category')}/></Field>
      <Field label="Unit Price (₹)" error={fe.unitPrice}><input required type="number" min="0" step="0.01" value={form.unitPrice} onChange={set('unitPrice')}/></Field>
      <Field label="Reorder Level" error={fe.reorderLevel}><input required type="number" min="0" step="1" value={form.reorderLevel} onChange={set('reorderLevel')}/></Field>
      {!editing && <>
        <div className="form-section-title">Initial batch details</div>
        <Field label="Batch Number" error={fe.batchNumber}><input required maxLength={60} value={form.batchNumber} onChange={set('batchNumber')}/></Field>
        <Field label="Quantity" error={fe.quantity}><input required type="number" min="0" step="1" value={form.quantity} onChange={set('quantity')}/></Field>
        <Field label="Expiry Date" error={fe.expiryDate}><input required type="date" min={todayLocal()} value={form.expiryDate} onChange={set('expiryDate')}/></Field>
      </>}
      <div className="form-actions">
        <button type="button" className="secondary-button" onClick={onClose}>Cancel</button>
        <button disabled={busy} className="primary-button">{busy ? 'Saving...' : editing ? 'Update Medicine' : 'Create Medicine'}</button>
      </div>
    </form>
  </Modal>
}
