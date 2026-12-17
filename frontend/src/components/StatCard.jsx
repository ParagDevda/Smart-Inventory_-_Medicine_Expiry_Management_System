export default function StatCard({ icon: Icon, label, value, trend, tone = 'blue', note }) {
  return <div className={`stat-card ${tone}`}><div className="stat-icon"><Icon size={23}/></div><div className="stat-copy"><span>{label}</span><strong>{value}</strong><small className={trend?.startsWith('-') ? 'negative' : 'positive'}>{trend} <em>{note}</em></small></div></div>
}
