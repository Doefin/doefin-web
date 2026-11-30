'use client'

import { useEffect, useState } from 'react'
import { describeServerOutcome, fetchBrowserAnalytics, type BrowserFallbackServerStatus } from '@/lib/browser-analytics'
import { hashrateFreshness, hashrateHpsToEhps, HASHRATE_STALE_AFTER_MS, parseCurrentHashrate, parseDifficultyAnalytics, type BackendData, type CurrentHashrate, type DifficultyAnalytics } from '@/lib/bitcoin-analytics-contract'
import { readableDifficulty, readableHashrate, readablePercentageChange } from '@/lib/readable-numbers'

type Kind = 'difficulty' | 'hashrate'
type Result = BackendData<DifficultyAnalytics> | BackendData<CurrentHashrate>

// Paths on this deployment's own API. The server passes the API address in, so
// staging browsers call the staging API and production browsers the production one.
const endpointPath: Record<Kind, string> = {
  difficulty: '/v1/block/analytics',
  hashrate: '/v3/bitcoin/hashrate/current',
}

function describe(result: Exclude<Result, { status: 'available' }>) {
  if (result.status === 'region-restricted') return `The API returned HTTP ${result.httpStatus}: access is region-restricted.`
  if (result.status === 'not-found') return 'The API returned HTTP 404; no published record is available.'
  if (result.status === 'invalid') return `The API returned HTTP ${result.httpStatus}, but its response did not match the supported schema.`
  return result.detail ?? (result.httpStatus ? `The API returned HTTP ${result.httpStatus}.` : 'The browser could not reach the API. CORS, network policy or a timeout may have blocked the request.')
}

const stamp = (value: string) => new Date(value).toLocaleString('en-GB', { timeZone: 'UTC', dateStyle: 'medium', timeStyle: 'medium', hour12: false }) + ' UTC'
const decimal = (value: number) => new Intl.NumberFormat('en-US', { maximumFractionDigits: 6 }).format(value)
export function BrowserAnalyticsFallback({ kind, serverStatus, apiBase }: { kind: Kind; serverStatus: BrowserFallbackServerStatus; apiBase: string }) {
  const [result, setResult] = useState<Result | null>(null)
  useEffect(() => {
    const controller = new AbortController()
    const timer = window.setTimeout(() => controller.abort(), 8000)
    const request = kind === 'difficulty'
      ? fetchBrowserAnalytics(apiBase + endpointPath.difficulty, parseDifficultyAnalytics, fetch, controller.signal)
      : fetchBrowserAnalytics(apiBase + endpointPath.hashrate, parseCurrentHashrate, fetch, controller.signal)
    request.then(value => {
      if (!controller.signal.aborted) setResult(value)
    })
    return () => { window.clearTimeout(timer); controller.abort() }
  }, [kind, apiBase])

  if (!result) return <div className="mt-4 border-t border-white/10 pt-4 text-xs text-subtle" role="status">Trying the public API from this browser…</div>
  if (result.status !== 'available') return <div className="mt-4 border-t border-white/10 pt-4 text-xs leading-relaxed text-subtle" role="status"><strong className="font-semibold text-body">Browser API request did not return usable data.</strong><p className="mt-2">{describe(result)}</p><p className="mt-2">Checked {stamp(result.receivedAt)}. No sample values are substituted.</p></div>

  if (kind === 'difficulty') {
    const data = result.data as DifficultyAnalytics
    const change = data.next_difficulty_pct_changes * 100
    return <div className="mt-4 border-t border-white/10 pt-4" role="status"><p className="text-[10px] font-bold uppercase tracking-wider text-highlight">Live API data from this browser · HTTP {result.httpStatus}</p><p className="mt-2 text-xs text-subtle">{describeServerOutcome(serverStatus)} Source height {data.current_block_height.toLocaleString('en-US')}.</p><dl className="mt-4 grid gap-3 text-xs sm:grid-cols-2">{[
      ['Current difficulty', readableDifficulty(data.current_difficulty)], ['Next difficulty point estimate', readableDifficulty(data.next_difficulty_estimation)],
      ['Estimated change', readablePercentageChange(data.next_difficulty_pct_changes)], ['Next adjustment block', data.next_difficulty_adjustment_block_height.toLocaleString('en-US')],
      ['Blocks remaining', data.blocks_till_next_adjustment.toLocaleString('en-US')], ['Average epoch block time', `${decimal(data.current_epoch_average_block_time)} seconds`],
    ].map(([label, value]) => <div key={label}><dt className="text-subtle">{label}</dt><dd className="tabular mt-1 break-all font-semibold text-body">{value}</dd></div>)}</dl><p className="mt-3 text-xs text-subtle">T means trillion. Difficulty has no unit. Values marked ~ are rounded.</p><details className="mt-4 border-t border-white/10 pt-3"><summary className="min-h-10 cursor-pointer text-xs font-semibold text-highlight">Show exact source values</summary><p className="mt-2 text-xs text-subtle">Analytics API, source block {data.current_block_height.toLocaleString('en-US')}. Browser response received {stamp(result.receivedAt)}.</p><dl className="mt-3 grid gap-3 text-xs sm:grid-cols-2">{[
      ['Current difficulty (no unit)', String(data.current_difficulty)], ['Estimated next difficulty (no unit)', String(data.next_difficulty_estimation)],
      ['Estimated difficulty change (source ratio)', String(data.next_difficulty_pct_changes)], ['Estimated difficulty change (ratio × 100)', `${String(change)}%`],
    ].map(([label, value]) => <div key={label}><dt className="text-subtle">{label}</dt><dd className="tabular mt-1 break-all text-body">{value}</dd></div>)}</dl></details><p className="mt-3 text-xs text-subtle">Forecast range: unavailable; this endpoint returns a point estimate only. Browser response received {stamp(result.receivedAt)}.</p></div>
  }

  const data = result.data as CurrentHashrate
  const freshness = hashrateFreshness(data.timestamp, result.receivedAt)
  const age = Math.max(0, (Date.parse(result.receivedAt) - data.timestamp * 1000) / 60000)
  const windows = [['120 blocks (~20 hours)', data.rolling_avg_hashrate_120], ['144 blocks (~1 day)', data.rolling_avg_hashrate_144], ['2,016 blocks (~2 weeks)', data.rolling_avg_hashrate_2016]] as const
  const present = windows.filter(([, value]) => value !== null)
  return <div className="mt-4 border-t border-white/10 pt-4" role="status"><p className="text-[10px] font-bold uppercase tracking-wider text-highlight">Live API data from this browser · HTTP {result.httpStatus}</p><p className="mt-2 text-xs text-subtle">{describeServerOutcome(serverStatus)} Source block {data.block_number.toLocaleString('en-US')} at {stamp(new Date(data.timestamp * 1000).toISOString())}.</p><p className="mt-2 text-xs text-subtle">{freshness === 'current' ? `Source record age ${decimal(age)} minutes (stale after ${HASHRATE_STALE_AFTER_MS / 60000} minutes).` : freshness === 'stale' ? `Source record is older than ${HASHRATE_STALE_AFTER_MS / 60000} minutes.` : 'Source time is ahead of response time; freshness cannot be established.'}</p>{present.length ? <dl className="mt-4 grid gap-3 text-xs sm:grid-cols-2">{present.map(([label, value]) => <div key={label}><dt className="text-subtle">{label}</dt><dd className="tabular mt-1 break-all font-semibold text-body">{readableHashrate(value)}</dd></div>)}</dl> : <p className="mt-3 text-xs text-subtle">The block record has no populated hashrate windows.</p>}{present.length > 0 && <details className="mt-4 border-t border-white/10 pt-3"><summary className="min-h-10 cursor-pointer text-xs font-semibold text-highlight">Show exact source values</summary><p className="mt-2 text-xs text-subtle">Hashrate API, source block {data.block_number.toLocaleString('en-US')} at {stamp(new Date(data.timestamp * 1000).toISOString())}.</p><dl className="mt-3 grid gap-3 text-xs sm:grid-cols-2">{present.map(([label, value]) => <div key={label}><dt className="text-subtle">{label}</dt><dd className="tabular mt-1 break-all text-body">{value} H/s</dd><dd className="tabular mt-1 break-all text-subtle">Exact conversion: {hashrateHpsToEhps(value ?? '')} EH/s</dd></div>)}</dl></details>}<p className="mt-3 text-xs text-subtle">EH/s means exahashes per second. Values marked ~ are rounded.</p><p className="mt-3 text-xs text-subtle">No range is inferred from rolling averages. Browser response received {stamp(result.receivedAt)}.</p></div>
}
