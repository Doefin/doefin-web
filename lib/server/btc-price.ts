import 'server-only'

/**
 * The BTC/USD price the calculators start from. Doefin's data API has no price, so this is
 * the one live figure read from outside it: mempool.space's public price endpoint, read on
 * the server only, so no visitor data reaches it. Every environment reads the same public
 * figure; this is not cross-environment wiring.
 *
 * A failed, malformed or old reading returns null and the calculators keep their labelled
 * sample price. The page always names the source and the time of the reading.
 */
export type LivePrice = { usd: number; at: string; source: 'mempool.space' }

const PRICE_URL = 'https://mempool.space/api/v1/prices'
const REVALIDATE_SECONDS = 300
export const PRICE_STALE_AFTER_MS = 2 * 60 * 60 * 1000

export function parseMempoolPrice(value: unknown, now = Date.now()): LivePrice | null {
  if (!value || typeof value !== 'object') return null
  const row = value as Record<string, unknown>
  const usd = row.USD, time = row.time
  if (typeof usd !== 'number' || !Number.isFinite(usd) || usd < 1000 || usd > 10_000_000) return null
  if (typeof time !== 'number' || !Number.isSafeInteger(time) || time <= 0) return null
  const ms = time * 1000
  if (ms > now + 5 * 60 * 1000 || now - ms > PRICE_STALE_AFTER_MS) return null
  return { usd: Math.round(usd), at: new Date(ms).toISOString(), source: 'mempool.space' }
}

export async function getBtcPrice(): Promise<LivePrice | null> {
  try {
    const response = await fetch(PRICE_URL, { next: { revalidate: REVALIDATE_SECONDS }, headers: { accept: 'application/json' }, signal: AbortSignal.timeout(6000) })
    if (!response.ok) return null
    return parseMempoolPrice(await response.json())
  } catch {
    return null
  }
}
