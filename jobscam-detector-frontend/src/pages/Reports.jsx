import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { MessageSquareWarning, Send, ShieldAlert } from 'lucide-react'
import { jobsApi, reportsApi } from '../api/services'
import { getErrorMessage } from '../api/client'
import { REPORT_TYPES, formatDate, reportLabel } from '../utils/risk'
import EmptyState from '../components/EmptyState'
import PageLoader from '../components/PageLoader'

export default function Reports() {
  const [params] = useSearchParams()
  const [reports, setReports] = useState([])
  const [jobs, setJobs] = useState([])
  const [form, setForm] = useState({ job: params.get('job') || '', report_type: 'payment_request', description: '' })
  const [typeFilter, setTypeFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loadError, setLoadError] = useState('')

  async function load() {
    setLoadError('')
    try {
      const [r, j] = await Promise.all([reportsApi.list(), jobsApi.list()])
      setReports(r); setJobs(j)
    } catch (err) { setLoadError(getErrorMessage(err, 'Could not load community reports.')) }
    finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])

  const jobsById = useMemo(() => Object.fromEntries(jobs.map((j) => [j.id, j])), [jobs])
  const visible = reports.filter((r) => typeFilter === 'all' || r.report_type === typeFilter)

  async function submit(e) {
    e.preventDefault(); setError(''); setMessage(''); setSubmitting(true)
    try {
      await reportsApi.create({ ...form, job: Number(form.job), description: form.description.trim() })
      setMessage('Thank you. Your report was submitted.')
      setForm({ job: '', report_type: 'payment_request', description: '' })
      await load()
    } catch (err) { setError(getErrorMessage(err, 'Could not submit the report.')) }
    finally { setSubmitting(false) }
  }

  return (
    <div className="page-content">
      <div className="page-heading"><div><div className="eyebrow">COMMUNITY WATCH</div><h1>Community reports</h1><p className="lead">Share concerns about a job listing and help others stay informed.</p></div><div className="heading-icon"><MessageSquareWarning size={24} /></div></div>
      <div className="reports-layout">
        <section className="panel report-list-panel">
          <div className="panel-heading"><div><span className="eyebrow">SHARED BY THE COMMUNITY</span><h2>Recent reports</h2></div><span className="count-pill">{visible.length}</span></div>
          <div className="filter-chips" role="group" aria-label="Filter by category">
            <button className={`chip ${typeFilter === 'all' ? 'active' : ''}`} onClick={() => setTypeFilter('all')}>All <b>{reports.length}</b></button>
            {REPORT_TYPES.map((t) => <button key={t.value} className={`chip ${typeFilter === t.value ? 'active' : ''}`} onClick={() => setTypeFilter(t.value)}>{t.label} <b>{reports.filter((r) => r.report_type === t.value).length}</b></button>)}
          </div>
          {loadError && <div className="alert alert-error">{loadError}</div>}
          {loading ? <PageLoader label="Loading reports…" /> : visible.length ? <div className="report-list">
            {visible.map((report) => (
              <article className="report-item" key={report.id}>
                <div className="report-icon"><ShieldAlert size={18} /></div>
                <div className="report-body">
                  <div className="report-title-row"><span className="type-pill">{reportLabel(report.report_type)}</span><span className="report-date">{formatDate(report.created_at)}</span></div>
                  <p>{report.description}</p>
                  <div className="report-byline">Reported by {report.username || 'a community member'} · <Link to={`/jobs/${report.job}`} className="text-link">{jobsById[report.job] ? `${jobsById[report.job].title} — ${jobsById[report.job].company_name}` : `Job #${report.job}`}</Link></div>
                </div>
              </article>
            ))}
          </div> : !loadError && <EmptyState title={reports.length ? 'No reports in this category' : 'No reports yet'} message={reports.length ? 'Try a different category.' : 'Be the first to share a concern about a listing.'} />}
        </section>
        <section className="panel submit-panel">
          <div className="form-icon"><Send size={19} /></div><span className="eyebrow">ADD YOUR VOICE</span><h2>Submit a report</h2><p className="form-intro">Have you noticed a suspicious request or misleading job offer? Share the details.</p>
          <form className="stack-form" onSubmit={submit}>
            <label>Job listing<select required value={form.job} onChange={(e) => setForm({ ...form, job: e.target.value })}><option value="">Choose a job</option>{jobs.map((job) => <option key={job.id} value={job.id}>#{job.id} · {job.title} — {job.company_name}</option>)}</select></label>
            <label>Report category<select value={form.report_type} onChange={(e) => setForm({ ...form, report_type: e.target.value })}>{REPORT_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}</select></label>
            <label>What happened?<textarea required minLength={10} rows={5} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Describe the suspicious activity or request…" /></label>
            {message && <div className="alert alert-success">{message}</div>}{error && <div className="alert alert-error">{error}</div>}
            <button className="button button-primary full-button" type="submit" disabled={submitting}><Send size={16} /> {submitting ? 'Submitting…' : 'Submit report'}</button>
          </form>
        </section>
      </div>
    </div>
  )
}
