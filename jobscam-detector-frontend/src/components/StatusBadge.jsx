export default function StatusBadge({ status }) {
  const value = String(status || 'Unknown')
  const cls = value.toLowerCase().includes('high') ? 'high' :
    value.toLowerCase().includes('suspicious') ? 'medium' :
    value.toLowerCase().includes('low') ? 'low' : 'neutral'
  return <span className={`status-badge ${cls}`}><i />{value}</span>
}
