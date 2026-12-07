import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { LogOut, Info, ShieldCheck } from 'lucide-react'
import { reportsApi } from '../api/services'
import { getErrorMessage } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { formatDate, reportLabel } from '../utils/risk'
import EmptyState from '../components/EmptyState'
import PageLoader from '../components/PageLoader'

export default function Profile() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [mine, setMine] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    // There is no "my reports" endpoint, so filter the shared list by username.
    reportsApi.list()
      .then((all) => setMine(all.filter((r) => r.username === user?.username)))
      .catch((err) => setError(getErrorMessage(err, 'Could not load your reports.')))
      .finally(() => setLoading(false))
  }, [user?.username])

  const initial = (user?.username || 'U').charAt(0).toUpperCase()
  return (
    <div className="page-content">
      <div className="page-heading"><div><div className="eyebrow">YOUR ACCOUNT</div><h1>My profile</h1><p className="lead">Your account details and the reports you have submitted.</p></div></div>
      <div className="profile-grid">
        <section className="panel profile-card">
          <div className="profile-avatar">{initial}</div>
          <h2>{user?.username || 'Signed-in user'}</h2>
          <span className="status-badge low"><i />Signed in</span>
          <dl className="kv-list">
            <div><dt>Username</dt><dd>{user?.username || '—'}</dd></div>
            <div><dt>User ID</dt><dd>{user?.id ?? '—'}</dd></div>
            <div><dt>Email</dt><dd>{user?.email || 'Not available'}</dd></div>
            <div><dt>Reports submitted</dt><dd>{loading ? '…' : mine.length}</dd></div>
          </dl>
          {!user?.email && <div className="analysis-note"><Info size={16} /><span>The sign-in API only returns tokens, so your email is shown only right after you register on this device.</span></div>}
          <button className="button button-secondary full-button" onClick={() => { logout(); navigate('/login') }}><LogOut size={16} /> Sign out</button>
        </section>
        <section className="panel">
          <div className="panel-heading"><div><span className="eyebrow">YOUR ACTIVITY</span><h2>My reports</h2></div><Link to="/reports" className="text-link">Submit a report</Link></div>
          {error && <div className="alert alert-error">{error}</div>}
          {loading ? <PageLoader label="Loading your reports…" /> : mine.length ? (
            <div className="report-list">{mine.map((r) => (
              <article className="report-item" key={r.id}>
                <div className="report-icon"><ShieldCheck size={18} /></div>
                <div className="report-body">
                  <div className="report-title-row"><span className="type-pill">{reportLabel(r.report_type)}</span><span className="report-date">{formatDate(r.created_at)}</span></div>
                  <p>{r.description}</p>
                  <div className="report-byline"><Link to={`/jobs/${r.job}`} className="text-link">View job #{r.job}</Link></div>
                </div>
              </article>
            ))}</div>
          ) : !error && <EmptyState title="You haven’t submitted any reports" message="If you spot a suspicious listing, report it so others are warned." />}
        </section>
      </div>
    </div>
  )
}
