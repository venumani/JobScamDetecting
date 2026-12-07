import { useEffect, useMemo, useState } from 'react'
import { Search, MapPin, Building2, ArrowUpRight, RefreshCw, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { jobsApi } from '../api/services'
import { getErrorMessage } from '../api/client'
import { useAuth } from '../context/AuthContext'
import useJobRisks from '../hooks/useJobRisks'
import StatusBadge from '../components/StatusBadge'
import EmptyState from '../components/EmptyState'
import PageLoader from '../components/PageLoader'

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'Low Risk', label: 'Low risk' },
  { key: 'Suspicious', label: 'Suspicious' },
  { key: 'High Risk', label: 'High risk' }
]

export default function Jobs() {
  const { isAuthenticated } = useAuth()
  const [jobs, setJobs] = useState([])
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [sort, setSort] = useState('newest')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const { risks, pending, scored, total, capped } = useJobRisks(jobs)

  async function loadJobs() {
    setLoading(true); setError('')
    try { setJobs(await jobsApi.list()) }
    catch (err) { setError(getErrorMessage(err, 'Unable to load jobs.')) }
    finally { setLoading(false) }
  }
  useEffect(() => { loadJobs() }, [])

  const counts = useMemo(() => {
    const c = { all: jobs.length, 'Low Risk': 0, Suspicious: 0, 'High Risk': 0 }
    Object.values(risks).forEach((a) => { if (c[a.status] !== undefined) c[a.status] += 1 })
    return c
  }, [jobs, risks])

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = jobs.filter((job) => {
      const text = `${job.title} ${job.company_name} ${job.location} ${job.description}`.toLowerCase()
      return (!q || text.includes(q)) && (filter === 'all' || risks[job.id]?.status === filter)
    })
    if (sort === 'risk') list.sort((a, b) => (risks[b.id]?.risk_score ?? -1) - (risks[a.id]?.risk_score ?? -1))
    return list // API already returns newest first
  }, [jobs, query, filter, sort, risks])

  return (
    <div className="page-content">
      <div className="page-heading">
        <div><div className="eyebrow">OPPORTUNITY DIRECTORY</div><h1>Explore job listings</h1><p className="lead">Search roles, filter by risk level, and review the details before you apply.</p></div>
        <div className="action-row">
          <button className="button button-secondary" onClick={loadJobs} disabled={loading}><RefreshCw size={16} /> Refresh</button>
          {isAuthenticated
            ? <Link to="/jobs/new" className="button button-primary"><Plus size={16} /> Add listing</Link>
            : <Link to="/login" className="button button-outline">Sign in to add listings</Link>}
        </div>
      </div>

      <div className="search-toolbar">
        <div className="search-box"><Search size={18} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by role, company, location or keyword…" aria-label="Search jobs" /></div>
        <select className="toolbar-select" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort jobs">
          <option value="newest">Newest first</option>
          <option value="risk">Highest risk first</option>
        </select>
        <span className="result-count">{visible.length} of {jobs.length} listings</span>
      </div>
      <div className="filter-chips" role="group" aria-label="Filter by risk level">
        {FILTERS.map(({ key, label }) => (
          <button key={key} className={`chip ${filter === key ? 'active' : ''}`} onClick={() => setFilter(key)}>
            {label} <b>{key === 'all' ? counts.all : counts[key]}</b>
          </button>
        ))}
        {pending > 0 && <span className="progress-note">Scoring listings… {scored}/{total}</span>}
      </div>
      {capped && <div className="alert alert-info">Risk scores are calculated for the {total} most recent listings only.</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {loading ? <PageLoader label="Loading opportunities…" /> : visible.length ? (
        <div className="jobs-grid">{visible.map((job) => (
          <article className="job-card" key={job.id}>
            <div className="job-card-top">
              <div className="company-avatar"><Building2 size={21} /></div>
              <div className="badge-group">
                {risks[job.id]
                  ? <><span className="score-chip">{risks[job.id].risk_score}/100</span><StatusBadge status={risks[job.id].status} /></>
                  : <StatusBadge status={pending > 0 ? 'Scoring…' : 'Not scored'} />}
              </div>
            </div>
            <h3>{job.title}</h3><div className="company-name">{job.company_name} <span className="job-id">· JOB #{job.id}</span></div>
            <div className="job-meta"><span><MapPin size={15} />{job.location || 'Location not specified'}</span><span>{job.salary || 'Salary not specified'}</span></div>
            <p className="job-description">{job.description || 'No description provided.'}</p>
            <div className="job-card-footer"><span className="muted-label">Review before applying</span><Link className="button button-outline button-small" to={`/jobs/${job.id}`}>View &amp; analyze <ArrowUpRight size={15} /></Link></div>
          </article>
        ))}</div>
      ) : <EmptyState title={jobs.length ? 'No matching jobs' : 'No job listings yet'} message={jobs.length ? 'Try another search term or risk filter.' : 'Add a job listing to start analyzing it.'} />}
    </div>
  )
}
