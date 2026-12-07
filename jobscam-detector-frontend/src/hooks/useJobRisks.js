import { useEffect, useMemo, useRef, useState } from 'react'
import { jobsApi } from '../api/services'

// The backend computes risk on demand (GET /api/jobs/{id}/analyze/) and does not store it,
// so list screens score jobs one by one and remember the results for this browser session.
const cache = new Map()      // jobId -> { risk_score, status, reasons }
const inflight = new Map()   // jobId -> Promise
const CONCURRENCY = 4
export const MAX_SCORED_JOBS = 100

export const invalidateRisk = (id) => cache.delete(Number(id))

export function analyzeJob(id, { fresh = false } = {}) {
  const key = Number(id)
  if (!fresh && cache.has(key)) return Promise.resolve(cache.get(key))
  if (!fresh && inflight.has(key)) return inflight.get(key)
  const request = jobsApi.analyze(key)
    .then((data) => { cache.set(key, data.analysis); return data.analysis })
    .finally(() => { if (inflight.get(key) === request) inflight.delete(key) })
  inflight.set(key, request)
  return request
}

export default function useJobRisks(jobs) {
  const [, rerender] = useState(0)
  const failed = useRef(new Set())
  const ids = useMemo(() => (jobs || []).slice(0, MAX_SCORED_JOBS).map((job) => job.id), [jobs])
  const key = ids.join(',')

  useEffect(() => {
    let cancelled = false
    failed.current = new Set()
    const queue = ids.filter((id) => !cache.has(id))
    async function worker() {
      while (!cancelled && queue.length) {
        const id = queue.shift()
        try { await analyzeJob(id) } catch { failed.current.add(id) }
        if (!cancelled) rerender((n) => n + 1)
      }
    }
    Array.from({ length: Math.min(CONCURRENCY, queue.length) }, worker)
    return () => { cancelled = true }
  }, [key]) // eslint-disable-line react-hooks/exhaustive-deps

  const risks = {}
  ids.forEach((id) => { if (cache.has(id)) risks[id] = cache.get(id) })
  const scored = Object.keys(risks).length
  const failedCount = ids.filter((id) => !cache.has(id) && failed.current.has(id)).length
  return {
    risks,
    scored,
    failed: failedCount,
    pending: ids.length - scored - failedCount,
    capped: (jobs || []).length > MAX_SCORED_JOBS
  }
}
