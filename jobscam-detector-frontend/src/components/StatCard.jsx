import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function StatCard({ label, value, note, icon: Icon, tone = 'blue', to }) {
  const body = (
    <>
      <div className={`stat-icon ${tone}`}><Icon size={20} /></div>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      <div className="stat-note">{note}{to && <ArrowUpRight size={14} />}</div>
    </>
  )
  return to ? <Link to={to} className="stat-card stat-card-link">{body}</Link> : <div className="stat-card">{body}</div>
}
