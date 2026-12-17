import { useState } from 'react'
import Modal from './Modal'
import Field from './Field'
import { medicineApi, getErrorMessage, getFieldErrors } from '../services/api'
import { todayLocal } from '../utils/format'

// batch === null -> POST /api/medicines/{id}/batches  (a new batch; the backend rejects expired dates)
// batch given    -> PUT  /api/medicines/{id}/batches/{batchId}  (correction)
export default function BatchModal({ medicine, batch = null, onClose, onSaved }) {
  const [form, setForm] = useState({
    batchNumber: batch?.batchNumber ?? '',
    quantity: batch?.quantity ?? '',
    expiryDate: batch?.expiryDate ?? ''
  })
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const set = key => e => setForm({ ...form, [key]: e.target.value })

  const submit = async e => {
    e.preventDefault()
    setBusy(true); setError(''); setFieldErrors({})
    const payload = { batchNumber: form.batchNumber.trim(), quantity: Number(form.quantity), expiryDate: form.expiryDate }
    try {
      const { data } = batch
        ? await medicineApi.updateBatch(medicine.id, batch.id, payload)
        : await medicineApi.addBatch(medicine.id, payload)
      onSaved(data)
      onClose()
    } catch (err) {
      setError(getErrorMessage(err)); setFieldErrors(getFieldErrors(err))
    } finally { setBusy(false) }
  }

  return <Modal title={batch ? 'Correct Batch' : 'Add New Batch'} onClose={onClose}>
    <form className="form-grid" onSubmit={submit}>
      {error && <div className="error-banner">{error}</div>}
      <p className="muted" style={{ gridColumn: '1/-1' }}>Medicine: <b>{medicine.name}</b></p>
      <Field label="Batch Number" error={fieldErrors.batchNumber}><input required maxLength={60} value={form.batchNumber} onChange={set('batchNumber')}/></Field>
      <Field label="Quantity" error={fieldErrors.quantity}><input required type="number" min="0" step="1" value={form.quantity} onChange={set('quantity')}/></Field>
      <Field label="Expiry Date" error={fieldErrors.expiryDate}><input required type="date" min={batch ? undefined : todayLocal()} value={form.expiryDate} onChange={set('expiryDate')}/></Field>
      <div className="form-actions">
        <button type="button" className="secondary-button" onClick={onClose}>Cancel</button>
        <button disabled={busy} className="primary-button">{busy ? 'Saving...' : 'Save Batch'}</button>
      </div>
    </form>
  </Modal>
}
