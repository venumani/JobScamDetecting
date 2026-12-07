import axios from 'axios'

export const BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000').replace(/\/+$/, '')

const REFRESH_KEY = 'jsd_refresh_token'

/**
 * Token storage.
 *  - The short-lived ACCESS token lives only in memory (never written to disk).
 *  - The REFRESH token is kept in localStorage so a page reload can restore the session.
 * (httpOnly cookies would be safer against XSS, but need backend changes.)
 */
let accessToken = null
let authFailureHandler = () => {}

export const tokenStore = {
  getAccess: () => accessToken,
  setAccess: (token) => { accessToken = token },
  getRefresh() { try { return localStorage.getItem(REFRESH_KEY) } catch { return null } },
  setRefresh(token) {
    try { token ? localStorage.setItem(REFRESH_KEY, token) : localStorage.removeItem(REFRESH_KEY) } catch { /* storage unavailable */ }
  },
  clear() { accessToken = null; this.setRefresh(null) }
}

/** AuthContext registers a callback so a failed refresh logs the user out of the UI. */
export const setAuthFailureHandler = (fn) => { authFailureHandler = fn }

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' }
})

api.interceptors.request.use((config) => {
  const token = tokenStore.getAccess()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Several requests can hit 401 at once; they all share one refresh call.
let refreshing = null
export function refreshAccessToken() {
  const refresh = tokenStore.getRefresh()
  if (!refresh) return Promise.reject(new Error('No refresh token'))
  if (!refreshing) {
    refreshing = axios
      .post(`${BASE_URL}/api/auth/refresh/`, { refresh }, { timeout: 15000 })
      .then(({ data }) => {
        tokenStore.setAccess(data.access)
        if (data.refresh) tokenStore.setRefresh(data.refresh) // only present if rotation is enabled
        return data.access
      })
      .finally(() => { refreshing = null })
  }
  return refreshing
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config
    const isAuthCall = original?.url?.includes('/api/auth/')
    if (error.response?.status === 401 && original && !original._retry && !isAuthCall && tokenStore.getRefresh()) {
      original._retry = true
      try {
        const token = await refreshAccessToken()
        original.headers.Authorization = `Bearer ${token}`
        return api(original)
      } catch (refreshError) {
        // Only log out if the server actually rejected the refresh token (not on a network blip).
        if ([400, 401].includes(refreshError.response?.status)) {
          tokenStore.clear()
          authFailureHandler()
        }
      }
    }
    return Promise.reject(error)
  }
)

const FIELD_LABELS = { non_field_errors: '', detail: '', report_type: 'Category', company_name: 'Company', recruiter_email: 'Recruiter email', company_website: 'Website' }
const labelFor = (key) => key in FIELD_LABELS ? FIELD_LABELS[key] : key.charAt(0).toUpperCase() + key.slice(1).replace(/_/g, ' ')

/** Per-field messages from a DRF 400 response, e.g. { username: 'A user with that username already exists.' } */
export function getFieldErrors(error) {
  const data = error?.response?.data
  if (error?.response?.status !== 400 || !data || typeof data !== 'object' || Array.isArray(data)) return {}
  return Object.fromEntries(Object.entries(data).map(([key, value]) => [key, [].concat(value).join(' ')]))
}

/** Turns any thrown error into a message that is safe and useful to show the user. */
export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (!error?.isAxiosError) return error?.message || fallback
  if (!error.response) {
    return error.code === 'ECONNABORTED'
      ? 'The server took too long to respond. Please try again.'
      : `Cannot reach the server at ${BASE_URL}. Make sure the Django backend is running.`
  }
  const { status, data } = error.response
  if (status >= 500) return 'The server ran into a problem. Please try again in a moment.'
  if (status === 403) return data?.detail || 'You do not have permission to do that.'
  if (status === 404) return data?.detail || 'That item could not be found.'
  if (data && typeof data === 'object') {
    if (typeof data.detail === 'string') return data.detail
    const parts = Object.entries(data).map(([key, value]) => {
      const text = [].concat(value).join(' ')
      const label = labelFor(key)
      return label ? `${label}: ${text}` : text
    })
    if (parts.length) return parts.join(' · ')
  }
  return fallback
}

export default api
