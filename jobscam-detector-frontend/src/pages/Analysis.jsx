import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ScanSearch, ShieldCheck, ArrowRight, BookOpen } from 'lucide-react'
import { jobsApi } from '../api/services'
import { getErrorMessage } from '../api/client'
import useJobRisks, { analyzeJob } from '../hooks/useJobRisks'
import AnalysisResult from '../components/AnalysisResult'
import StatusBadge from '../components/StatusBadge'
import EmptyState from '../components/EmptyState'
import PageLoader from '../components/PageLoader'

export default function Analysis() {
  const [params, setParams] = useSearchParams()
  const selectedId = params.get('job') || ''
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [analysis, setAnalysis] = useState(null)
  const [analyzing, setAnalyzing] = useState(false)
  const [analysisError, setAnalysisError] = useState('')
  const { risks, pending, capped } = useJobRisks(jobs)

  useEffect(() => {
    jobsApi.list().then(setJobs).catch((err) => setError(getErrorMessage(err, 'Unable to load jobs.'))).finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    setAnalysis(null); setAnalysisError('')
    if (!selectedId) return undefined
    let active = true
    setAnalyzing(true)
    analyzeJob(selectedId, { fresh: true })
      .then((data) => active && setAnalysis(data))
      .catch((err) => active && setAnalysisError(getErrorMessage(err, 'Analysis failed.')))
      .finally(() => active && setAnalyzing(false))
    return () => { active = false }
  }, [selectedId])

  const selected = jobs.find((j) => String(j.id) === selectedId)
  const ranked = useMemo(
    () => jobs.filter((j) => risks[j.id]).sort((a, b) => risks[b.id].risk_score - risks[a.id].risk_score),
    [jobs, risks]
  )

  return (
    <div className="page-content">
      <div className="page-heading"><div><div className="eyebrow">RULE-BASED DETECTION</div><h1>Scam analysis</h1><p className="lead">Pick a listing to see its risk score out of 100, the rules that triggered, and how to verify it.</p></div></div>
      {error && <div className="alert alert-error">{error}</div>}
      {loading ? <PageLoader label="Loading listings…" /> : !jobs.length ? (
        <div className="panel"><EmptyState title="No listings to analyze" message="Add a job listing first, then come back to analyze it." /><div className="center-row"><Link to="/jobs/new" className="button button-primary">Add a listing</Link></div></div>
      ) : (
        <>
          <div className="analysis-page">
            <section className="panel">
              <span className="eyebrow">CHOOSE A LISTING</span>
              <div className="stack-form analysis-picker">
                <label>Job listing
                  <select value={selectedId} onChange={(e) => setParams(e.target.value ? { job: e.target.value } : {})}>
                    <option value="">Select a job to analyze…</option>
                    {jobs.map((job) => <option key={job.id} value={job.id}>#{job.id} · {job.title} — {job.company_name}</option>)}
                  </select>
                </label>
              </div>
              {selected && <div className="picked-job"><strong>{selected.title}</strong><span>{selected.company_name}{selected.location && ` · ${selected.location}`}</span><Link to={`/jobs/${selected.id}`} className="text-link">Open full listing <ArrowRight size={14} /></Link></div>}
              <div className="rules-box">
                <h3><BookOpen size={15} /> How the score works</h3>
                <p>Each rule adds points (capped at 100). Scores of 30–59 are <b>Suspicious</b> and 60+ are <b>High Risk</b>.</p>
                <ul>
                  <li><b>+30</b> each payment request (registration/training/processing fee, deposit, upfront payment)</li>
                  <li><b>+15</b> each unrealistic promise (guaranteed job, no interview, instant offer)</li>
                  <li><b>+15</b> recruiter uses a free email provider</li>
                  <li><b>+20</b> salary claim of 50 LPA or more</li>
                </ul>
                <small>Pure Python rules. No machine learning is involved.</small>
              </div>
            </section>
            <aside className="panel analysis-panel">
              <div className="analysis-heading"><div className="analysis-icon"><ShieldCheck size={20} /></div><div><span className="eyebrow">RESULT</span><h2>{selected ? selected.title : 'Risk analysis'}</h2></div></div>
              {analysisError && <div className="alert alert-error">{analysisError}</div>}
              {analysis ? <AnalysisResult analysis={analysis} /> : (
                <div className="analysis-empty"><div className="analysis-empty-icon"><ScanSearch size={25} /></div><strong>{analyzing ? 'Running checks…' : 'Nothing selected yet'}</strong><p>{analyzing ? 'Applying the rule-based checks.' : 'Choose a listing on the left to run the analysis.'}</p></div>
              )}
            </aside>
          </div>

          <section className="panel ranking-panel">
            <div className="panel-heading"><div><span className="eyebrow">ALL LISTINGS</span><h2>Ranked by risk score</h2></div>{pending > 0 && <span className="progress-note">Scoring… {ranked.length}/{jobs.length}</span>}</div>
            {capped && <div className="alert alert-info">Only the 100 most recent listings are scored.</div>}
            {ranked.length ? (
              <div className="table-wrap"><table><thead><tr><th>SCORE</th><th>STATUS</th><th>POSITION</th><th>COMPANY</th><th>TRIGGERS</th><th /></tr></thead><tbody>
                {ranked.map((job) => (
                  <tr key={job.id}>
                    <td><strong>{risks[job.id].risk_score}/100</strong></td>
                    <td><StatusBadge status={risks[job.id].status} /></td>
                    <td><strong>{job.title}</strong><small>Job #{job.id}</small></td>
                    <td>{job.company_name}</td>
                    <td>{risks[job.id].reasons.length} rule{risks[job.id].reasons.length === 1 ? '' : 's'}</td>
                    <td><button className="row-action link-button" onClick={() => { setParams({ job: String(job.id) }); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>Analyze <ArrowRight size={14} /></button></td>
                  </tr>
                ))}
              </tbody></table></div>
            ) : <div className="loading-line">Scoring listings…</div>}
          </section>
        </>
      )}
    </div>
  )
}
