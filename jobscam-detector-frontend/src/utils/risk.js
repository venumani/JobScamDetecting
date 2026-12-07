// Presentation helpers for the rule-based analysis returned by GET /api/jobs/{id}/analyze/

export const levelOf = (status) => {
  const value = String(status || '').toLowerCase()
  if (value.includes('high')) return 'high'
  if (value.includes('suspicious')) return 'medium'
  if (value.includes('low')) return 'low'
  return 'neutral'
}

export const REPORT_TYPES = [
  { value: 'payment_request', label: 'Payment request' },
  { value: 'fake_job', label: 'Fake job' },
  { value: 'fake_company', label: 'Fake company' },
  { value: 'fake_recruiter', label: 'Fake recruiter' },
  { value: 'other', label: 'Other concern' }
]
export const reportLabel = (value) => REPORT_TYPES.find((t) => t.value === value)?.label || String(value || '').replace(/_/g, ' ')

export const formatDate = (iso) => (iso ? new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : '')

/**
 * The backend returns { risk_score, status, reasons[] } but no advice, so verification
 * steps are derived here from the status and the reason text (see rules_engine.py).
 */
export function recommendationsFor(analysis) {
  if (!analysis) return []
  const reasons = (analysis.reasons || []).join(' | ').toLowerCase()
  const tips = []
  if (reasons.includes('payment request')) tips.push('Do not pay any fee (registration, training, deposit or processing). Genuine employers do not charge candidates to hire them.')
  if (reasons.includes('job promise')) tips.push('Treat guaranteed offers or "no interview" claims with caution. Real hiring involves screening and an interview.')
  if (reasons.includes('free email')) tips.push('Ask for an email on the company’s own domain and check that the domain matches the official company website.')
  if (reasons.includes('salary')) tips.push('Compare the salary with market data for this role and location, and ask how the figure is made up.')
  if (analysis.status !== 'Low Risk') {
    tips.push('Look the company up independently: its official website, LinkedIn page and recent reviews. Do not rely on links the recruiter sent you.')
    tips.push('Confirm the vacancy on the company’s official careers page or by contacting the company through a number you found yourself.')
  }
  if (analysis.status === 'High Risk') tips.push('Do not share ID documents, bank details or OTPs. Consider submitting a community report for this listing.')
  if (analysis.status === 'Low Risk') tips.push('No warning rules were triggered, but that is not a guarantee. Still verify the employer before sharing personal information.')
  return tips
}
