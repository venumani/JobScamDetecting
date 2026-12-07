import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ShieldCheck, ArrowRight, LockKeyhole } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { getErrorMessage } from '../api/client'

export default function Login() {
  const { login } = useAuth()
  const [form, setForm] = useState({ username: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function submit(e) {
    e.preventDefault(); setBusy(true); setError('')
    try { await login(form.username, form.password) } // GuestOnly redirects once signed in
    catch (err) { setError(getErrorMessage(err, 'Login failed. Check your username and password.')) }
    finally { setBusy(false) }
  }
  return <AuthLayout title="Welcome back" subtitle="Sign in to continue your safer job search."><form className="stack-form" onSubmit={submit}><label>Username<input required value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} placeholder="Enter your username" autoComplete="username" /></label><label>Password<input required type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="Enter your password" autoComplete="current-password" /></label>{error && <div className="alert alert-error">{error}</div>}<button className="button button-primary full-button" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'} <ArrowRight size={17} /></button><p className="auth-switch">New to JobShield? <Link to="/register">Create an account</Link></p></form></AuthLayout>
}

export function AuthLayout({ title, subtitle, children }) {
  return <div className="auth-page"><div className="auth-decoration"><div className="auth-decoration-grid" /><div className="auth-brand"><div className="brand-mark"><ShieldCheck size={23} /></div><strong>JobShield</strong></div><div className="auth-message"><span className="eyebrow">CONFIDENCE IN EVERY APPLICATION</span><h1>Find your next role.<br /><em>Not your next risk.</em></h1><p>Clearer warning signs for a safer, more informed job search.</p><div className="auth-trust"><LockKeyhole size={16} /> Transparent rule-based checks</div></div></div><div className="auth-form-side"><div className="auth-form-card"><div className="auth-mobile-brand"><ShieldCheck /> JobShield</div><span className="eyebrow">YOUR ACCOUNT</span><h2>{title}</h2><p className="form-intro">{subtitle}</p>{children}</div></div></div>
}
