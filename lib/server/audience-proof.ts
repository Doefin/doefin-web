import 'server-only'
import type { AudienceProofKind } from '@/content/audience-types'
import type { HistoryPoint } from '@/lib/server/landing-history'
import { getPublicMarketSnapshot } from '@/lib/server/public-market-snapshot'
import { PUBLIC_MARKET_STALE_MS } from '@/lib/public-markets'
import { dateLong, int } from '@/lib/format'

/** The one number in an audience page's hero, with what it means and where it came from. */
export type AudienceProof = {
  value: string
  label: string
  detail: string
  /** When the figure was read or took effect: the ISO value and the words the page prints. */
  asOf?: { iso: string; text: string }
  source: string
}

type History = { points: HistoryPoint[]; retrievedAt: string } | null

const signed = (n: number, digits = 2) => `${n >= 0 ? '+' : '−'}${Math.abs(n).toFixed(digits)}%`

/** The latest difficulty adjustment and what it does to expected production at the same hashrate. */
async function production(history: History): Promise<AudienceProof | null> {
  const last = history?.points.at(-1)
  if (!history || !last || !Number.isFinite(last.changePct)) return null
  const change = last.changePct / 100
  const effect = (1 / (1 + change) - 1) * 100
  return {
    value: signed(last.changePct),
    label: `Difficulty change at block ${int(last.height)}`,
    detail: `At the same hashrate, all else equal, that is ${Math.abs(effect).toFixed(2)}% ${effect < 0 ? 'less' : 'more'} expected BTC production: 1 ÷ (1 ${change >= 0 ? '+' : '−'} ${Math.abs(change).toFixed(4)}) − 1.`,
    asOf: { iso: last.date, text: dateLong(last.date) },
    source: 'Doefin data API, block header at the adjustment',
  }
}

/** Open markets with both prices, only from a snapshot read in the last few minutes. */
async function markets(): Promise<AudienceProof | null> {
  const snapshot = await getPublicMarketSnapshot().catch(() => null)
  if (!snapshot || !snapshot.markets.length || Date.now() - Date.parse(snapshot.fetchedAt) > PUBLIC_MARKET_STALE_MS) return null
  const thresholds = snapshot.markets.map(market => market.difficultyTrillions)
  const low = Math.min(...thresholds), high = Math.max(...thresholds)
  const count = snapshot.markets.length
  return {
    value: String(count),
    label: count === 1 ? 'Open market with a Yes and a No price' : 'Open markets with a Yes and a No price',
    detail: low === high ? `Threshold ${low}T. Current difficulty ${snapshot.currentDifficultyTrillions.toFixed(2)}T at block ${int(snapshot.currentBlock)}.` : `Thresholds from ${low}T to ${high}T. Current difficulty ${snapshot.currentDifficultyTrillions.toFixed(2)}T at block ${int(snapshot.currentBlock)}.`,
    asOf: { iso: snapshot.fetchedAt, text: `as of ${new Date(snapshot.fetchedAt).toLocaleString('en-GB', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'UTC' })} UTC` },
    source: 'Doefin order book, indicative prices',
  }
}

/**
 * The first figure that is available and current, in the page's order. A page never shows
 * zero markets or a stale reading: when nothing live is available it shows a labelled
 * arithmetic fact instead, which is a different claim, not a substitute value.
 */
export async function audienceProof(kind: AudienceProofKind, history: History): Promise<AudienceProof> {
  // The page passes the history it charts, so the hero and the chart always agree.
  const order = kind === 'markets' ? [markets, () => production(history)] : [() => production(history)]
  for (const read of order) {
    const proof = await read().catch(() => null)
    if (proof) return proof
  }
  return {
    value: '−9.09%',
    label: 'Expected BTC production after a 10% difficulty rise',
    detail: 'At the same hashrate, all else equal: 1 ÷ 1.10 − 1 = −9.09%. Arithmetic, not a forecast.',
    source: 'Arithmetic',
  }
}
