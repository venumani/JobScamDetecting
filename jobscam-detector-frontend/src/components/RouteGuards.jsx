import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import PageLoader from './PageLoader'

/** Wrap routes that need a signed-in user. Remembers where the user was heading. */
export function RequireAuth() {
  const { status } = useAuth()
  const location = useLocation()
  if (status === 'loading') return <PageLoader label="Restoring your session…" />
  if (status !== 'authenticated') return <Navigate to="/login" replace state={{ from: location }} />
  return <Outlet />
}

/** Login/Register are for signed-out users; signed-in users go where they were heading. */
export function GuestOnly() {
  const { status } = useAuth()
  const location = useLocation()
  if (status === 'loading') return <PageLoader label="Loading…" />
  if (status === 'authenticated') {
    const from = location.state?.from
    return <Navigate to={from ? `${from.pathname}${from.search || ''}` : '/'} replace />
  }
  return <Outlet />
}
