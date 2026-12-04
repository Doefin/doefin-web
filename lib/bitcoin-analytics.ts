import 'server-only'
import { apiBaseUrl } from '@/lib/environment'
import { apiFailure, parseAverageFee, parseCurrentHashrate, parseDifficultyAnalytics, type AverageFee, type BackendData, type CurrentHashrate, type DifficultyAnalytics } from './bitcoin-analytics-contract'

const apiBase = apiBaseUrl
// Difficulty and hashrate move with each block, about every ten minutes. Five minutes
// keeps them current while CloudFront serves the pages. Only HTTP 200 responses are
// cached, so a failed read is retried on the next request.
const LIVE_DATA_REVALIDATE_SECONDS = 300
async function fetchEndpoint<T>(path: string, parse: (value: unknown) => T | null): Promise<BackendData<T>> {
  const receivedAt = new Date().toISOString()
  let url: URL
  try {
    url = new URL(path, `${apiBase()}/`)
    if (!['https:', 'http:'].includes(url.protocol)) throw new Error('Unsupported API protocol')
  } catch {
    return { status: 'unavailable', httpStatus: null, receivedAt, detail: 'API base URL is invalid' }
  }
  try {
    const response = await fetch(url, { next: { revalidate: LIVE_DATA_REVALIDATE_SECONDS }, headers: { accept: 'application/json' }, signal: AbortSignal.timeout(8000) })
    let body: unknown
    try { body = await response.json() } catch { body = null }
    const respondedAt = new Date().toISOString()
    if (!response.ok) return apiFailure(response.status, body, respondedAt)
    const data = parse(body)
    return data ? { status: 'available', httpStatus: response.status, receivedAt: respondedAt, data } : { status: 'invalid', httpStatus: response.status, receivedAt: respondedAt }
  } catch {
    return { status: 'unavailable', httpStatus: null, receivedAt: new Date().toISOString() }
  }
}

export const getDifficultyAnalytics = () => fetchEndpoint<DifficultyAnalytics>('/v1/block/analytics', parseDifficultyAnalytics)
export const getCurrentHashrate = () => fetchEndpoint<CurrentHashrate>('/v3/bitcoin/hashrate/current', parseCurrentHashrate)
export const getAverageFee = () => fetchEndpoint<AverageFee>('/v3/bitcoin/fees/average', parseAverageFee)
