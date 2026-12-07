import { useCallback, useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Building2, MapPin, Globe, Mail, ScanSearch, ShieldCheck, Pencil, Trash2, Flag, RefreshCw, Banknote } from 'lucide-react'
import { jobsApi, reportsApi } from '../api/services'
import { getErrorMessage } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { analyzeJob, invalidateRisk } from '../hooks/useJobRisks'
import { formatDate, reportLabel } from '../utils/risk'
import AnalysisResult from '../components/AnalysisResult'
import PageLoader from '../components/PageLoader'

export default function JobDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()
  const [job, setJob] = useState(null)
  const [analysis, setAnalysis] = useState(null)
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)
  const [analyzing, setAnalyzing] = useState(false)
  const [error, setError] = useState('')
  const [analysisError, setAnalysisError] = useState('')
  const [deleting, setDeleting] = useState(false)

  const runAnalysis = useCallback(async () => {
    setAnalyzing(true); setAnalysisError('')
    try { setAnalysis(await analyzeJob(id, { fresh: true })) }
    catch (err) { setAnalysisError(getErrorMessage(err, 'Analysis failed.')) }
    finally { setAnalyzing(false) }
  }, [id])

  useEffect(() => {
    let active = true
    setLoading(true); setError(''); setJob(null); setAnalysis(null)
    jobsApi.get(id)
      .then((data) => { if (active) { setJob(data); runAnalysis() } })
      .catch((err) => active && setError(getErrorMessage(err, 'Could not load this job listing.')))
      .finally(() => active && setLoading(false))
    return () => { active = false }
  }, [id, runAnalysis])

  // Community reports are only readable by signed-in users (backend rule).
  useEffect(() => {
    if (!isAuthenticated) { setReports([]); return }
    reportsApi.list().then((all) => setReports(all.filter((r) => String(r.job) === String(id)))).catch(() => setReports([]))
  }, [id, isAuthenticated])

  async function handleDelete() {
    if (!window.confirm(`Delete “${job.title}” at ${job.company_name}? Any community reports for it will be deleted too.`)) return
    setDeleting(true); setError('')
    try { await jobsApi.remove(id); invalidateRisk(id); navigate('/jobs') }
    catch (err) { setError(getErrorMessage(err, 'Could not delete this listing.')); setDeleting(false) }
  }

  if (loading) return <div className="page-content"><PageLoader label="Loading job details…" /></div>
  if (!job) return <div className="page-content"><div className="alert alert-error">{error || 'Job not found.'}</div><Link to="/jobs" className="text-link">Back to jobs</Link></div>

  return (
    <div className="page-content">
      <Link to="/jobs" className="back-link"><ArrowLeft size={16} /> Back to job listings</Link>
      <div className="detail-layout">
        <div className="panel job-detail-panel">
          <div className="detail-company-icon"><Building2 size={25} /></div>
          <div className="eyebrow">JOB LISTING · #{job.id}{job.created_at && ` · POSTED ${formatDate(job.created_at).toUpperCase()}`}</div>
          <h1>{job.title}</h1><h3 className="detail-company">{job.company_name}</h3>
          <div className="detail-meta"><span><MapPin size={16} />{job.location || 'Location not specified'}</span><span><Banknote size={16} />{job.salary || 'Salary not specified'}</span></div>
          <div className="section-divider" />
          <h2>Job description</h2><p className="description-text">{job.description || 'No description provided.'}</p>
          <div className="section-divider" />
          <h2>Recruiter information</h2>
          <div className="info-list">
            {job.recruiter_email && <div><Mail size={16} /><span>{job.recruiter_email}</span></div>}
            {job.company_website && <div><Globe size={16} /><a href={job.company_website} target="_blank" rel="noreferrer noopener">{job.company_website}</a></div>}
            {!job.recruiter_email && !job.company_website && <p className="muted-label">No recruiter contact details provided.</p>}
          </div>
          <div className="action-row action-row-top">
            <button className="button button-primary" onClick={runAnalysis} disabled={analyzing}>{analysis ? <RefreshCw size={16} /> : <ScanSearch size={17} />}{analyzing ? 'Analyzing…' : analysis ? 'Re-run analysis' : 'Run scam analysis'}</button>
            {isAuthenticated ? (
              <>
                <Link to={`/reports?job=${job.id}`} className="button button-secondary"><Flag size={15} /> Report this job</Link>
                <Link to={`/jobs/${job.id}/edit`} className="button button-secondary"><Pencil size={15} /> Edit</Link>
                <button className="button button-danger" onClick={handleDelete} disabled={deleting}><Trash2 size={15} /> {deleting ? 'Deleting…' : 'Delete'}</button>
              </>
            ) : <Link to="/login" state={{ from: { pathname: `/jobs/${job.id}` } }} className="button button-secondary">Sign in to report or edit</Link>}
          </div>
          {error && <div className="alert alert-error">{error}</div>}
          {isAuthenticated && reports.length > 0 && (
            <>
              <div className="section-divider" />
              <h2>Community reports for this job ({reports.length})</h2>
              <div className="mini-reports">{reports.map((r) => (
                <div key={r.id} className="mini-report"><span className="type-pill">{reportLabel(r.report_type)}</span><p>{r.description}</p><small>{r.username} · {formatDate(r.created_at)}</small></div>
              ))}</div>
            </>
          )}
        </div>
        <aside className="panel analysis-panel">
          <div className="analysis-heading"><div className="analysis-icon"><ShieldCheck size={20} /></div><div><span className="eyebrow">SAFETY CHECK</span><h2>Risk analysis</h2></div></div>
          {analysisError && <div className="alert alert-error">{analysisError}</div>}
          {analysis ? <AnalysisResult analysis={analysis} /> : (
            <div className="analysis-empty"><div className="analysis-empty-icon"><ScanSearch size={25} /></div><strong>{analyzing ? 'Running checks…' : 'Ready to review'}</strong><p>{analyzing ? 'Applying the rule-based checks to this listing.' : 'Run the rule-based checks to see the risk score and the reasons behind it.'}</p></div>
          )}
        </aside>
      </div>
    </div>
  )
}
