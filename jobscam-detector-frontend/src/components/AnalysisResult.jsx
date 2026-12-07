import { AlertTriangle, ShieldCheck, Info, ListChecks } from 'lucide-react'
import StatusBadge from './StatusBadge'
import { levelOf, recommendationsFor } from '../utils/risk'

/** Renders the { risk_score, status, reasons } object returned by the analyze endpoint. */
export default function AnalysisResult({ analysis }) {
  const score = Number(analysis.risk_score ?? 0)
  const level = levelOf(analysis.status)
  const tips = recommendationsFor(analysis)
  return (
    <div className="analysis-result">
      <div className={`score-ring level-${level}`} style={{ '--score': `${Math.min(score, 100)}%` }} role="img" aria-label={`Risk score ${score} out of 100`}>
        <div><strong>{score}</strong><span>out of 100</span></div>
      </div>
      <StatusBadge status={analysis.status} />
      <h3>Why this rating</h3>
      {analysis.reasons?.length
        ? <ul className="reason-list">{analysis.reasons.map((reason, i) => <li key={i}><AlertTriangle size={16} />{reason}</li>)}</ul>
        : <div className="no-flags"><ShieldCheck size={17} />No warning rules were triggered.</div>}
      <h3><ListChecks size={14} /> Recommended next steps</h3>
      <ul className="rec-list">{tips.map((tip, i) => <li key={i}>{tip}</li>)}</ul>
      <div className="analysis-note"><Info size={16} /><span>A rule-based score is a warning signal, not proof. A low score does not guarantee a job is genuine.</span></div>
    </div>
  )
}
