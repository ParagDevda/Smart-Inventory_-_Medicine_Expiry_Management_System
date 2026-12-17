import { useEffect, useState } from 'react'
import { IndianRupee, ReceiptText, PackageCheck } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import StatCard from '../components/StatCard'
import { reportApi, getErrorMessage } from '../services/api'
import { money, number } from '../utils/format'

// GET /api/reports/daily-sales?date= -> { date, saleCount, unitsSold, totalRevenue, items[] }
export default function Reports() {
  const [date, setDate] = useState('')        // '' = let the server pick "today" in its own time zone
  const [report, setReport] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let active = true
    setBusy(true)
    reportApi.dailySales(date).then(r => { if (active) { setReport(r.data); setError('') } })
      .catch(e => { if (active) setError(getErrorMessage(e)) })
      .finally(() => { if (active) setBusy(false) })
    return () => { active = false }
  }, [date])

  const shown = busy ? '…' : null
  return <div className="page">
    <div className="page-heading"><div><p className="eyebrow">ANALYTICS</p><h1>Daily Sales Report</h1><p className="muted">Revenue, number of sales and units sold for the selected date.</p></div>
      <label className="date-chip">Report date <input type="date" value={date || report?.date || ''} onChange={e => setDate(e.target.value)}/></label></div>
    {error && <div className="error-banner">{error}</div>}
    <div className="stats-grid three">
      <StatCard icon={IndianRupee} label="Total Revenue" value={shown ?? money(report?.totalRevenue)} tone="purple"/>
      <StatCard icon={ReceiptText} label="Sales" value={shown ?? number(report?.saleCount)} tone="blue"/>
      <StatCard icon={PackageCheck} label="Units Sold" value={shown ?? number(report?.unitsSold)} tone="teal"/>
    </div>
    {report && report.items.length === 0 && !busy && <section className="panel"><p className="muted">No sales were recorded on {report.date}.</p></section>}
    {report?.items.length > 0 && <>
      <section className="panel report-chart"><div className="panel-head"><h2>Revenue by medicine</h2><span className="muted">{report.date}</span></div>
        <div className="chart"><ResponsiveContainer><BarChart data={report.items.map(i => ({ name: i.medicineName, amount: Number(i.amount) }))}>
          <CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="name" fontSize={11}/><YAxis fontSize={11}/><Tooltip formatter={v => money(v)}/><Bar dataKey="amount" fill="#176fe0" radius={[6, 6, 0, 0]}/>
        </BarChart></ResponsiveContainer></div></section>
      <section className="panel"><h2 className="section-title">Items Sold</h2><div className="table-wrap"><table>
        <thead><tr><th>Medicine</th><th>Quantity</th><th>Amount</th></tr></thead>
        <tbody>{report.items.map(i => <tr key={i.medicineId}><td><b>{i.medicineName}</b></td><td>{number(i.quantity)}</td><td>{money(i.amount)}</td></tr>)}</tbody>
      </table></div></section>
    </>}
  </div>
}
