import 'server-only'
import type { LandingCopy } from '@/dictionaries'
import { getDifficultyAnalytics } from '@/lib/bitcoin-analytics'
import { difficultyFreshness } from '@/lib/bitcoin-analytics-contract'
import type { PublicMarket } from '@/lib/public-markets'
import { getPublicMarketSnapshot } from '@/lib/server/public-market-snapshot'
import { getLandingHistory } from '@/lib/server/landing-history'

const fill = (template: string, values: Record<string, string>) => template.replace(/\{(\w+)\}/g, (match, key: string) => values[key] ?? match)
const signedPercent = (ratio: number) => `${ratio < 0 ? '−' : '+'}${Math.abs(ratio * 100).toFixed(2)}%`
const utcTime = (iso: string) => new Date(iso).toLocaleString('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false })

/** Hero chart: average network hashrate over the last 25 adjustment periods, from the data API. */
export async function HeroChart({ copy }: { copy: LandingCopy }) {
  const history = await getLandingHistory()
  const points = (history?.points ?? []).flatMap(point => point.averageEH === null ? [] : [{ height: point.height, v: point.averageEH }])
  if (points.length < 2) return <HeroChartFrame copy={copy}><p className="chart-source">{copy.dataDelayedShort}</p></HeroChartFrame>
  const values = points.map(point => point.v)
  const low = Math.min(...values), high = Math.max(...values)
  const x = (i: number) => 23 + (i / (points.length - 1)) * 496
  const y = (v: number) => 215 - ((v - low) / (high - low || 1)) * 180
  const line = points.map((point, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)} ${y(point.v).toFixed(1)}`).join(' ')
  const last = points[points.length - 1]
  return <HeroChartFrame copy={copy}>
    <svg className="chart" viewBox="0 0 540 240" preserveAspectRatio="none" role="img"
      aria-label={fill(copy.illustrativeLinesForBitcoinHashrate, { from: String(Math.round(points[0].v)), to: String(Math.round(last.v)) })}>
      <path className="chart-grid" d="M22 30H518M22 82H518M22 134H518M22 186H518M22 30V220M121 30V220M220 30V220M319 30V220M418 30V220M518 30V220" />
      {/* Streams in after the motion script has run, so it skips the reveal animation. */}
      <g className="chart-series">
        <path className="chart-area" d={`${line} L519 240H23Z`} />
        <path className="chart-main" d={line} />
        <circle className="chart-end" cx={x(points.length - 1)} cy={y(last.v)} r="5" />
        <circle className="chart-end-core" cx={x(points.length - 1)} cy={y(last.v)} r="1.5" />
      </g>
    </svg>
    <figcaption className="chart-source">{fill(copy.illustrativeChartNotLiveData, { block: last.height.toLocaleString('en-US') })}</figcaption>
  </HeroChartFrame>
}

function HeroChartFrame({ copy, children }: { copy: LandingCopy; children: React.ReactNode }) {
  return <figure className="chart-panel" aria-labelledby="chart-title">
    <div className="chart-header">
      <p className="hero-chart-title" id="chart-title">{copy.bitcoinHashrateAndPrice}</p>
      <div className="chart-legend" aria-label={copy.chartSeries}><span className="chart-key chart-key-hashrate">{copy.hashrate2}</span></div>
    </div>
    {children}
  </figure>
}

export function HeroChartFallback({ copy }: { copy: LandingCopy }) {
  return <HeroChartFrame copy={copy}><p className="chart-source" role="status">{copy.loadingNetworkData}</p></HeroChartFrame>
}

/** Hero market card: the open markets for the nearest observation block, or the next adjustment estimate. */
export async function HeroMarkets({ copy }: { copy: LandingCopy }) {
  const snapshot = await getPublicMarketSnapshot().catch(() => null)
  const nearest = snapshot?.markets[0]?.targetBlock
  const rows: PublicMarket[] = snapshot && nearest ? snapshot.markets.filter(market => market.targetBlock === nearest).slice(0, 3) : []
  if (!snapshot || !rows.length) return <HeroMarketFrame copy={copy}><div className="market-scroll"><p className="empty pb-2 pt-4" role="status">{await noMarketLine(copy)}</p></div></HeroMarketFrame>
  const currency = rows[0].currency
  return <HeroMarketFrame copy={copy}>
    <div className="market-scroll">
      <table className="market-table" aria-label={copy.illustrativeBitcoinDifficultyMarketQuotes}>
        <caption className="market-source">{fill(copy.illustrativeQuotesInCbbtcNot, { currency, time: utcTime(snapshot.fetchedAt) })}</caption>
        <colgroup><col className="strike-col" /></colgroup>
        <colgroup><col className="yes-col" /><col className="currency-col" /><col className="no-col" /></colgroup>
        <thead>
          <tr className="context-row">
            <th id="strike-heading" className="strike-heading" rowSpan={2} scope="col"><span className="table-eyebrow">{copy.difficultyThreshold}</span></th>
            <th colSpan={3} className="block-meta" scope="colgroup">
              <span className="table-eyebrow">{copy.block}{' '}<strong className="block-number">{nearest!.toLocaleString('en-US')}</strong></span>
              <span className="table-meta">{copy.exampleObservationBlock}</span>
            </th>
          </tr>
          <tr className="column-row">
            <th className="yes-label" scope="col">{copy.buyYes}</th>
            <th scope="col">{copy.currency}</th>
            <th className="no-label" scope="col">{copy.buyNo}</th>
          </tr>
        </thead>
        <tbody>{rows.map(market => <tr key={market.id}>
          <th scope="row">{market.difficultyTrillions.toLocaleString('en-US', { maximumFractionDigits: 2 })}T</th>
          <td><span className="quote quote-yes">{Number(market.yesPrice).toFixed(2)}</span></td>
          <td>{currency === 'cbBTC'
            ? <span className="market-currency-icon" role="img" aria-label={copy.cbBtcWrappedBitcoin}><img src="/images/bitcoin.svg" width={24} height={24} alt="" /></span>
            : <span className="table-meta">{currency}</span>}</td>
          <td><span className="quote quote-no">{Number(market.noPrice).toFixed(2)}</span></td>
        </tr>)}</tbody>
      </table>
    </div>
  </HeroMarketFrame>
}

/** With no open market, the card states the next adjustment estimate, or that the data is delayed. */
async function noMarketLine(copy: LandingCopy) {
  const result = await getDifficultyAnalytics()
  if (result.status !== 'available' || difficultyFreshness(result.data) === 'stale') return copy.dataDelayedShort
  return fill(copy.noOpenMarket, {
    change: signedPercent(result.data.next_difficulty_pct_changes),
    block: result.data.next_difficulty_adjustment_block_height.toLocaleString('en-US'),
  })
}

function HeroMarketFrame({ copy, children }: { copy: LandingCopy; children: React.ReactNode }) {
  return <section className="market-panel" aria-labelledby="market-title">
    <p className="market-title" id="market-title">{copy.willBitcoinDifficultyBeAt}</p>
    {children}
  </section>
}

export function HeroMarketsFallback({ copy }: { copy: LandingCopy }) {
  return <HeroMarketFrame copy={copy}><div className="market-scroll"><p className="empty pb-2 pt-4" role="status">{copy.loadingNetworkData}</p></div></HeroMarketFrame>
}
