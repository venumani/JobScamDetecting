import { NavLink, Outlet, useLocation, useNavigate, Link } from 'react-router-dom'
import {
  ShieldCheck, LayoutDashboard, BriefcaseBusiness, ScanSearch,
  MessageSquareWarning, UserRound, LogIn, LogOut, Menu, X, Sparkles
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'

const links = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/jobs', label: 'Job listings', icon: BriefcaseBusiness },
  { to: '/analysis', label: 'Scam analysis', icon: ScanSearch },
  { to: '/reports', label: 'Community reports', icon: MessageSquareWarning },
  { to: '/profile', label: 'My profile', icon: UserRound }
]

const titleFor = (path) => {
  if (path === '/') return 'Dashboard'
  if (path === '/jobs/new') return 'Add listing'
  if (/^\/jobs\/[^/]+\/edit$/.test(path)) return 'Edit listing'
  if (path.startsWith('/jobs/')) return 'Job details'
  if (path === '/jobs') return 'Job listings'
  if (path.startsWith('/analysis')) return 'Scam analysis'
  if (path.startsWith('/reports')) return 'Community reports'
  if (path.startsWith('/profile')) return 'My profile'
  return 'Job safety'
}

export default function Layout() {
  const [open, setOpen] = useState(false)
  const { isAuthenticated, user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => { setOpen(false) }, [location.pathname])

  function signOut() {
    logout()
    navigate('/login')
  }

  const initial = (user?.username || (isAuthenticated ? 'U' : 'G')).charAt(0).toUpperCase()

  return (
    <div className="app-shell">
      <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><ShieldCheck size={23} /></div>
          <div><strong>JobShield</strong><span>JOB SCAM DETECTOR</span></div>
          <button className="mobile-close icon-button" onClick={() => setOpen(false)} aria-label="Close menu"><X /></button>
        </div>
        <div className="nav-caption">WORKSPACE</div>
        <nav className="side-nav">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <Icon size={18} /><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <div className="tip-icon"><Sparkles size={17} /></div>
            <strong>Stay alert</strong>
            <p>Never pay money to secure a job offer. Verify employers independently.</p>
          </div>
          {isAuthenticated ? (
            <button className="nav-link logout-link" onClick={signOut}><LogOut size={18} />Sign out</button>
          ) : (
            <NavLink className="nav-link" to="/login"><LogIn size={18} />Sign in</NavLink>
          )}
          <div className="sidebar-foot">Made to support safer job searches</div>
        </div>
      </aside>
      {open && <button className="mobile-overlay" onClick={() => setOpen(false)} aria-label="Close navigation" />}
      <main className="main-area">
        <header className="topbar">
          <button className="mobile-menu icon-button" onClick={() => setOpen(true)} aria-label="Open menu"><Menu /></button>
          <div className="breadcrumb">Workspace <span>/</span> <b>{titleFor(location.pathname)}</b></div>
          <div className="topbar-right">
            <span className="status-dot" /> Rule-based protection
            {isAuthenticated
              ? <Link to="/profile" className="user-chip" title="My profile"><span className="avatar">{initial}</span><span className="user-name">{user?.username}</span></Link>
              : <Link to="/login" className="avatar" title="Sign in">{initial}</Link>}
          </div>
        </header>
        <div className="page-wrap"><Outlet /></div>
      </main>
    </div>
  )
}
