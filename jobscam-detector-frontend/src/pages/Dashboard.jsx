import { useEffect, useMemo, useState } from 'react'
import { BriefcaseBusiness, ShieldAlert, ShieldCheck, ScanSearch, TriangleAlert, ArrowRight, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { jobsApi, reportsApi } from '../api/services'
import { getErrorMessage } from '../api/client'
import { useAuth } from '../context/AuthContext'
import useJobRisks from '../hooks/useJobRisks'
import { formatDate, reportLabel } from '../utils/risk'
import StatCard from '../components/StatCard'
import StatusBadge from '../components/StatusBadge'
import EmptyState from '../components/EmptyState'
import PageLoader from '../components/PageLoader'

export default function Dashboard() {
  const { user } = useAuth()
  const [jobs, setJobs] = useState([])
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)
  const [jobsError, setJobsError] = useState('')
  const [reportsError, setReportsError] = useState('')
  const { risks, scored, pending, capped } = useJobRisks(jobs)

  useEffect(() => {
    let active = true
    Promise.allSettled([jobsApi.list(), reportsApi.list()]).then(([j, r]) => {
      if (!active) return
      if (j.status === 'fulfilled') setJobs(j.value); else setJobsError(getErrorMessage(j.reason, 'Could not load job listings.'))
      if (r.status === 'fulfilled') setReports(r.value); else setReportsError(getErrorMessage(r.reason, 'Could not load community reports.'))
      setLoading(false)
    })
    return () => { active = false }
  }, [])

  const jobsById = useMemo(() => Object.fromEntries(jobs.map((j) => [j.id, j])), [jobs])
  const tally = useMemo(() => {
    const t = { low: 0, suspicious: 0, high: 0 }
    Object.values(risks).forEach((a) => {
      if (a.status === 'High Risk') t.high += 1
      else if (a.status === 'Suspicious') t.suspicious += 1
      else t.low += 1
    })
    return t
  }, [risks])
  const scoring = pending > 0
  const num = (n) => (loading ? '—' : n)
  const scoreNum = (n) => (loading || (scoring && scored === 0) ? '—' : n)

  return (
    <div className="page-content">
      <section className="welcome-row">
        <div><div className="eyebrow"><span className="eyebrow-line" /> JOB SAFETY OVERVIEW</div><h1>Welcome back{user?.username ? `, ${user.username}` : ''}.<br /><em>Stay one step ahead.</em></h1><p className="lead">Live figures from your job listings and community reports. Risk is calculated by the rule engine each time you open this page.</p></div>
        <div className="action-row"><Link to="/jobs/new" className="button button-secondary"><Plus size={16} /> Add listing</Link><Link to="/analysis" className="button button-primary"><ScanSearch size={17} /> Analyze a job</Link></div>
      </section>
      {jobsError && <div className="alert alert-error">{jobsError}</div>}
      <section className="stats-grid">
        <StatCard label="Total job listings" value={num(jobs.length)} note="Stored in the database" icon={BriefcaseBusiness} tone="blue" to="/jobs" />
        <StatCard label="Jobs analyzed" value={scoreNum(scored)} note={scoring ? `Scoring… ${scored}/${scored + pending}` : 'Scored by the rule engine'} icon={ShieldCheck} tone="green" to="/analysis" />
        <StatCard label="Suspicious jobs" value={scoreNum(tally.suspicious)} note="Score 30–59" icon={TriangleAlert} tone="orange" to="/jobs" />
        <StatCard label="High-risk jobs" value={scoreNum(tally.high)} note="Score 60 and above" icon={ShieldAlert} tone="red" to="/jobs" />
      </section>

      <section className="content-grid dashboard-grid">
        <div className="panel recent-panel">
          <div className="panel-heading"><div><span className="eyebrow">LATEST OPPORTUNITIES</span><h2>Recent job listings</h2></div><Link to="/jobs" className="text-link">View all <ArrowRight size={15} /></Link></div>
          {loading ? <PageLoader label="Loading job listings…" /> : jobs.length ? (
            <div className="table-wrap"><table><thead><tr><th>POSITION</th><th>COMPANY</th><th>RISK</th><th /></tr></thead><tbody>
              {jobs.slice(0, 5).map((job) => (
                <tr key={job.id}>
                  <td><Link to={`/jobs/${job.id}`} className="title-link"><strong>{job.title}</strong></Link><small>Job #{job.id}{job.created_at && ` · ${formatDate(job.created_at)}`}</small></td>
                  <td>{job.company_name}</td>
                  <td>{risks[job.id] ? <span className="badge-group"><span className="score-chip">{risks[job.id].risk_score}</span><StatusBadge status={risks[job.id].status} /></span> : <StatusBadge status={scoring ? 'Scoring…' : 'Not scored'} />}</td>
                  <td><Link className="row-action" to={`/jobs/${job.id}`}>Review <ArrowRight size={14} /></Link></td>
                </tr>
              ))}
            </tbody></table></div>
          ) : <EmptyState title="No job listings yet" message="Add your first listing to see it analyzed here." />}
        </div>
        <div className="panel breakdown-panel">
          <span className="eyebrow">RISK BREAKDOWN</span>
          <h2>Across {scored} analyzed {scored === 1 ? 'listing' : 'listings'}</h2>
          {scored > 0 ? (
            <>
              <div className="risk-bar" role="img" aria-label={`${tally.low} low risk, ${tally.suspicious} suspicious, ${tally.high} high risk`}>
                {tally.low > 0 && <i className="seg-low" style={{ flex: tally.low }} />}
                {tally.suspicious > 0 && <i className="seg-medium" style={{ flex: tally.suspicious }} />}
                {tally.high > 0 && <i className="seg-high" style={{ flex: tally.high }} />}
              </div>
              <ul className="risk-legend">
                <li><i className="seg-low" />Low risk<b>{tally.low}</b></li>
                <li><i className="seg-medium" />Suspicious<b>{tally.suspicious}</b></li>
                <li><i className="seg-high" />High risk<b>{tally.high}</b></li>
              </ul>
            </>
          ) : <p className="muted-label">{loading || scoring ? 'Calculating…' : 'No listings analyzed yet.'}</p>}
          {capped && <p className="muted-label">Based on the 100 most recent listings.</p>}
        </div>
      </section>

      <section className="panel">
        <div className="panel-heading"><div><span className="eyebrow">COMMUNITY WATCH</span><h2>Recent community reports</h2></div><Link to="/reports" className="text-link">View all ({reports.length}) <ArrowRight size={15} /></Link></div>
        {reportsError && <div className="alert alert-error">{reportsError}</div>}
        {loading ? <PageLoader label="Loading reports…" /> : reports.length ? (
          <div className="report-list">{reports.slice(0, 4).map((r) => (
            <article className="report-item" key={r.id}>
              <div className="report-icon"><ShieldAlert size={18} /></div>
              <div className="report-body">
                <div className="report-title-row"><span className="type-pill">{reportLabel(r.report_type)}</span><span className="report-date">{formatDate(r.created_at)}</span></div>
                <p>{r.description}</p>
                <div className="report-byline">Reported by {r.username || 'a community member'} · <Link to={`/jobs/${r.job}`} className="text-link">{jobsById[r.job]?.title || `Job #${r.job}`}</Link></div>
              </div>
            </article>
          ))}</div>
        ) : !reportsError && <EmptyState title="No community reports yet" message="Reports submitted by signed-in users will appear here." />}
      </section>
      <div className="disclaimer"><ShieldAlert size={16} /><span>Risk indicators are guidance, not proof of fraud. Always verify the employer through independent, trusted sources.</span></div>
    </div>
  )
}
