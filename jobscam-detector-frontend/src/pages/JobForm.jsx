import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Save } from 'lucide-react'
import { jobsApi } from '../api/services'
import { getErrorMessage, getFieldErrors } from '../api/client'
import { invalidateRisk } from '../hooks/useJobRisks'
import PageLoader from '../components/PageLoader'

const EMPTY = { title: '', company_name: '', description: '', salary: '', location: '', recruiter_email: '', company_website: '' }

/** One form for both POST /api/jobs/ (create) and PUT /api/jobs/{id}/ (edit). */
export default function JobForm() {
  const { id } = useParams()
  const editing = Boolean(id)
  const navigate = useNavigate()
  const [form, setForm] = useState(EMPTY)
  const [loading, setLoading] = useState(editing)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})

  useEffect(() => {
    if (!editing) return
    jobsApi.get(id)
      .then((job) => setForm(Object.fromEntries(Object.keys(EMPTY).map((k) => [k, job[k] ?? '']))))
      .catch((err) => setError(getErrorMessage(err, 'Could not load this job listing.')))
      .finally(() => setLoading(false))
  }, [id, editing])

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  async function submit(e) {
    e.preventDefault(); setSaving(true); setError(''); setFieldErrors({})
    try {
      const saved = editing ? await jobsApi.update(id, form) : await jobsApi.create(form)
      invalidateRisk(saved.id)
      navigate(`/jobs/${saved.id}`)
    } catch (err) {
      const fields = getFieldErrors(err)
      setFieldErrors(fields)
      setError(Object.keys(fields).length ? 'Please fix the highlighted fields.' : getErrorMessage(err, 'Could not save this listing.'))
      setSaving(false)
    }
  }

  if (loading) return <div className="page-content"><PageLoader label="Loading listing…" /></div>

  const field = (key, label, props = {}) => (
    <label className={props.wide ? 'wide' : ''}>{label}
      {props.textarea
        ? <textarea rows={8} value={form[key]} onChange={set(key)} required={props.required} placeholder={props.placeholder} />
        : <input type={props.type || 'text'} value={form[key]} onChange={set(key)} required={props.required} placeholder={props.placeholder} maxLength={props.maxLength} />}
      {fieldErrors[key] && <span className="field-error">{fieldErrors[key]}</span>}
    </label>
  )

  return (
    <div className="page-content">
      <Link to={editing ? `/jobs/${id}` : '/jobs'} className="back-link"><ArrowLeft size={16} /> {editing ? 'Back to job' : 'Back to job listings'}</Link>
      <div className="page-heading"><div><div className="eyebrow">{editing ? 'EDIT LISTING' : 'NEW LISTING'}</div><h1>{editing ? 'Edit job listing' : 'Add a job listing'}</h1><p className="lead">Fill in as much as you know. Recruiter email, salary and description feed directly into the scam checks.</p></div></div>
      <form className="panel stack-form form-grid" onSubmit={submit} noValidate={false}>
        {field('title', 'Job title', { required: true, maxLength: 200, placeholder: 'e.g. Python Developer' })}
        {field('company_name', 'Company name', { required: true, maxLength: 200, placeholder: 'e.g. Acme Technologies' })}
        {field('location', 'Location', { maxLength: 150, placeholder: 'e.g. Hyderabad' })}
        {field('salary', 'Salary', { maxLength: 100, placeholder: 'e.g. 8 LPA' })}
        {field('recruiter_email', 'Recruiter email', { type: 'email', placeholder: 'recruiter@company.com' })}
        {field('company_website', 'Company website', { type: 'url', placeholder: 'https://company.com' })}
        {field('description', 'Job description', { textarea: true, required: true, wide: true, placeholder: 'Paste the full job description here…' })}
        {error && <div className="alert alert-error wide">{error}</div>}
        <div className="form-actions wide">
          <button className="button button-primary" disabled={saving}><Save size={16} /> {saving ? 'Saving…' : editing ? 'Save changes' : 'Save listing'}</button>
          <Link to={editing ? `/jobs/${id}` : '/jobs'} className="button button-secondary">Cancel</Link>
        </div>
      </form>
    </div>
  )
}
