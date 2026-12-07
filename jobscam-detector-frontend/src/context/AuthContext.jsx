import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { authApi } from '../api/services'
import { refreshAccessToken, setAuthFailureHandler, tokenStore } from '../api/client'

const AuthContext = createContext(null)
const USER_KEY = 'jsd_user'

function readStoredUser() {
  try { return JSON.parse(localStorage.getItem(USER_KEY)) || {} } catch { return {} }
}
function writeStoredUser(user) {
  try { user ? localStorage.setItem(USER_KEY, JSON.stringify(user)) : localStorage.removeItem(USER_KEY) } catch { /* ignore */ }
}
// JWT payloads are readable by the client (they are signed, not secret). We only read user_id.
function decodeUserId(token) {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    return JSON.parse(atob(payload)).user_id ?? null
  } catch { return null }
}
const buildUser = (token, stored) => ({ username: stored.username || '', email: stored.email || '', id: decodeUserId(token) })

export function AuthProvider({ children }) {
  const [status, setStatus] = useState('loading') // 'loading' | 'authenticated' | 'anonymous'
  const [user, setUser] = useState(null)

  const endSession = useCallback(() => {
    tokenStore.clear()
    writeStoredUser(null)
    setUser(null)
    setStatus('anonymous')
  }, [])

  // On first load, trade the stored refresh token for a fresh in-memory access token.
  useEffect(() => {
    let active = true
    setAuthFailureHandler(endSession)
    if (!tokenStore.getRefresh()) { setStatus('anonymous'); return undefined }
    refreshAccessToken()
      .then((token) => { if (active) { setUser(buildUser(token, readStoredUser())); setStatus('authenticated') } })
      .catch((error) => {
        if (!active) return
        if ([400, 401].includes(error.response?.status)) endSession() // refresh token expired or invalid
        else { setUser(null); setStatus('anonymous') }                // backend unreachable: keep token, retry on next login/reload
      })
    return () => { active = false }
  }, [endSession])

  const startSession = useCallback((tokens, username, email = '') => {
    tokenStore.setAccess(tokens.access)
    tokenStore.setRefresh(tokens.refresh)
    const stored = { username, email }
    writeStoredUser(stored)
    setUser(buildUser(tokens.access, stored))
    setStatus('authenticated')
  }, [])

  const login = useCallback(async (username, password) => {
    const tokens = await authApi.login(username, password)
    const previous = readStoredUser()
    startSession(tokens, username, previous.username === username ? previous.email : '')
  }, [startSession])

  const register = useCallback(async (username, email, password) => {
    await authApi.register({ username, email, password })
    let tokens
    try { tokens = await authApi.login(username, password) }
    catch { throw new Error('Your account was created, but automatic sign-in failed. Please sign in.') }
    startSession(tokens, username, email)
  }, [startSession])

  // The backend has no token-blacklist endpoint, so logout clears the tokens on this device.
  const logout = useCallback(() => endSession(), [endSession])

  const value = useMemo(() => ({
    status, user, isAuthenticated: status === 'authenticated', login, register, logout
  }), [status, user, login, register, logout])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
