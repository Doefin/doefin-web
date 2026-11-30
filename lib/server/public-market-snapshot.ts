import { unstable_cache } from 'next/cache'
import { normalizePublicSnapshot } from '@/lib/public-markets'

/** Fixed public GET endpoints: caller-controlled upstream URLs are never accepted. */
const ORIGIN = new URL(process.env.NEXT_PUBLIC_TRADING_APP_URL || 'https://app.doefin.com').origin // the trading app, set per environment
export class PublicMarketDataUnavailable extends Error {
  constructor(readonly status: number) { super(status === 451 ? 'Market data is unavailable in this location.' : 'The application data service is unavailable.') }
}
async function read(path: string): Promise<unknown> {
  const response = await fetch(`${ORIGIN}${path}`, { cache: 'no-store', signal: AbortSignal.timeout(12_000), headers: { Accept: 'application/json' } })
  if (!response.ok) throw new PublicMarketDataUnavailable(response.status)
  return response.json()
}
async function readSnapshot() {
  const [analytics, markets, fees] = await Promise.all([
    read('/api/analytics'), read('/api/markets?status=Active'),
    read('/api/backend/v3/bitcoin/fees/average').catch(() => null),
  ])
  return normalizePublicSnapshot(analytics, markets, fees)
}

// Pages that render the snapshot (homepages, /for/*) stay cacheable: one read a minute,
// stored with the time it was read, so `fetchedAt` stays true. A failed read throws and
// is not stored.
const cachedSnapshot = unstable_cache(readSnapshot, ['public-market-snapshot'], { revalidate: 60 })

/** `fresh` skips the cache; the refresh endpoint behind the pages' Refresh button uses it. */
export function getPublicMarketSnapshot({ fresh = false }: { fresh?: boolean } = {}) {
  return fresh ? readSnapshot() : cachedSnapshot()
}
