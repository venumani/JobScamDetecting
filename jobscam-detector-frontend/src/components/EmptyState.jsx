import { SearchX } from 'lucide-react'
export default function EmptyState({ title = 'Nothing to show yet', message = 'Try again after adding some data.' }) {
  return <div className="empty-state"><div className="empty-icon"><SearchX /></div><strong>{title}</strong><p>{message}</p></div>
}
