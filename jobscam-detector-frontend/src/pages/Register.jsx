import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { getErrorMessage } from '../api/client'
import { AuthLayout } from './Login'

export default function Register() {
  const { register } = useAuth()
  const [form, setForm] = useState({ username: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function submit(e) {
    e.preventDefault(); setBusy(true); setError('')
    try { await register(form.username, form.email, form.password) } // GuestOnly redirects once signed in
    catch (err) { setError(getErrorMessage(err, 'Registration failed. Check the details and try again.')) }
    finally { setBusy(false) }
  }
  return <AuthLayout title="Create your account" subtitle="Join the community and make more informed job decisions."><form className="stack-form" onSubmit={submit}><label>Username<input required minLength={3} value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} placeholder="Choose a username" autoComplete="username" /></label><label>Email address<input required type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" autoComplete="email" /></label><label>Password<input required minLength={8} type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="At least 8 characters" autoComplete="new-password" /></label>{error && <div className="alert alert-error">{error}</div>}<button className="button button-primary full-button" disabled={busy}>{busy ? 'Creating account…' : 'Create account'} <ArrowRight size={17} /></button><p className="auth-switch">Already registered? <Link to="/login">Sign in</Link></p></form></AuthLayout>
}
