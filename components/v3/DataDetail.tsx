import type { ReactNode } from 'react'
import Link from '@/components/routing/SiteLink'
import { Breadcrumbs } from '@/components/content/Breadcrumbs'
import { Container } from '@/components/layout/Container'
import type { HistoryPoint } from '@/lib/server/landing-history'
import { dateShort, int, pct } from '@/lib/format'
import { jsonLd, pageNodeId, publisherRef } from '@/lib/seo'
import { site } from '@/lib/site'
import { Arrow } from './Arrow'
import styles from './data-detail.module.css'

export const dataPanel = 'rounded-panel border border-white/10 bg-surface/25 p-5 sm:p-7'
export const dataCopy = 'text-sm leading-[1.85] text-subtle'

export function DataDetail({ title, summary, category, current, crumbs = [], children, datasetNotice }: {
  title: string; summary: string; category: string; current: 'difficulty' | 'hashrate';
  crumbs?: { name: string; href: string }[]; children: ReactNode; datasetNotice?: ReactNode
}) {
  return <Container className="pb-16 pt-5 sm:pb-20 sm:pt-9">
    <div className="hidden sm:block"><Breadcrumbs items={[{ name: 'Data', href: '/data' }, ...crumbs]} /></div>
    <header className="mt-2 sm:mt-7">
      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-highlight">Data field guide / {category}</p>
      <h1 className="tabular mt-3 max-w-4xl text-balance text-[32px] font-extrabold leading-[1.13] tracking-[-0.035em] sm:text-[46px]">{title}</h1>
      <p className="mt-4 max-w-2xl text-[15px] leading-[1.8] text-subtle">{summary}</p>
      <p className="mt-4 max-w-2xl border-l-2 border-caution/50 pl-3 text-xs leading-[1.8] text-subtle">{datasetNotice ?? <>Figures come from Doefin's data API and show the block they were read at. When the API falls behind, the page says Data delayed.</>}</p>
    </header>
    <nav aria-label="Data guides" className="mb-6 mt-6 flex flex-wrap gap-2 sm:mb-8">
      <Link href="/data" className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-white/10 px-3 text-xs font-semibold text-subtle hover:border-brand/40 hover:text-highlight">← Data library</Link>
      {[['difficulty', 'Difficulty'], ['hashrate', 'Hashrate']].map(([slug, name]) => <Link key={slug} href={'/data/' + slug} aria-current={current === slug ? 'page' : undefined} className={`inline-flex min-h-10 items-center rounded-lg border px-3 text-xs font-semibold ${current === slug ? 'border-chart/30 bg-chart/10 text-highlight' : 'border-white/10 text-subtle hover:border-brand/40 hover:text-highlight'}`}>{name}</Link>)}
    </nav>
    {children}
  </Container>
}

export function DataSection({ id, eyebrow, title, description, children }: { id?: string; eyebrow?: string; title: string; description?: ReactNode; children: ReactNode }) {
  return <section id={id} className="mt-11 scroll-mt-28 sm:mt-14">
    <div className="mb-6 max-w-3xl">{eyebrow && <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.13em] text-highlight">{eyebrow}</p>}<h2 className="text-2xl font-extrabold tracking-[-0.025em] sm:text-[28px]">{title}</h2>{description && <div className={'mt-3 ' + dataCopy}>{description}</div>}</div>
    {children}
  </section>
}

export function DataFields({ rows }: { rows: { label: string; value: ReactNode; note?: string }[] }) {
  return <dl className="divide-y divide-white/10">{rows.map(row => <div key={row.label} className="grid gap-2 py-4 first:pt-0 last:pb-0 sm:grid-cols-[1fr_1.2fr] sm:gap-6"><dt className="text-xs leading-relaxed text-subtle">{row.label}</dt><dd className="tabular text-sm font-semibold leading-relaxed text-body">{row.value}{row.note && <span className="mt-1 block text-xs font-normal leading-[1.7] text-subtle">{row.note}</span>}</dd></div>)}</dl>
}

/** Adjustment history from the data API, one point per difficulty adjustment. */
export type SeriesHistory = { points: HistoryPoint[]; retrievedAt: string } | null

/**
 * Dataset markup for the series a data page shows, built from the same points as its chart
 * and table, so it describes exactly what the page shows and is absent when the data is delayed.
 */
function seriesDataset(path: string, metric: 'difficultyT' | 'hashrateEH', title: string, points: (HistoryPoint & { v: number })[]) {
  const isDifficulty = metric === 'difficultyT'
  const first = points[0].date.slice(0, 10)
  const last = points[points.length - 1].date.slice(0, 10)
  return {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    '@id': pageNodeId(path, 'dataset'),
    name: title,
    description: isDifficulty
      ? `Bitcoin mining difficulty set at each of the last ${points.length} difficulty adjustments, with the block height and date of each adjustment and the percentage change from the one before. Read from the Doefin data API.`
      : `Average Bitcoin network hashrate in each of the last ${points.length} difficulty adjustment periods, with the block height and date of each adjustment. Each value is implied from the period's difficulty and the time its 2,016 blocks took. Read from the Doefin data API.`,
    url: `${site.url}${path}`,
    creator: publisherRef,
    publisher: publisherRef,
    isAccessibleForFree: true,
    temporalCoverage: `${first}/${last}`,
    // The series changes only at an adjustment: the newest one is when this dataset last changed.
    // The sitemap uses the same date. retrievedAt (when it was read) is shown on the page instead.
    dateModified: points[points.length - 1].date,
    variableMeasured: [
      isDifficulty
        ? { '@type': 'PropertyValue', name: 'Mining difficulty', unitText: 'T (trillions)' }
        : { '@type': 'PropertyValue', name: 'Average network hashrate', unitText: 'EH/s' },
      { '@type': 'PropertyValue', name: 'Block height of the adjustment' },
      { '@type': 'PropertyValue', name: 'Difficulty change at the adjustment', unitText: 'percent' },
    ],
    ...(isDifficulty ? {} : { measurementTechnique: "Implied from each period's difficulty and the time its 2,016 blocks took; an estimate, not a count of machines." }),
  }
}

/** Pass `dataset` (the page path) only on the page that publishes the series, so each dataset has one home. */
export function DataSeries({ metric, history, dataset }: { metric: 'difficultyT' | 'hashrateEH'; history: SeriesHistory; dataset?: string }) {
  const isDifficulty = metric === 'difficultyT'
  const unit = isDifficulty ? 'T' : 'EH/s'
  const gap = isDifficulty ? '' : ' '
  const title = isDifficulty ? 'Bitcoin difficulty at each adjustment' : 'Average network hashrate in each adjustment period'
  const read = (point: HistoryPoint) => isDifficulty ? point.difficultyT ?? null : point.averageEH
  const points = (history?.points ?? []).flatMap(point => { const v = read(point); return v === null || !Number.isFinite(v) ? [] : [{ ...point, v }] })
  if (!history || points.length < 2) return <div role="status" className={`${dataPanel} border-caution/30`}>
    <p className="text-sm font-semibold text-body">Data delayed.</p>
    <p className="mt-2 text-xs leading-relaxed text-subtle">The adjustment history could not be loaded from the data API. This chart shows no substitute values.</p>
  </div>
  const value = (n: number) => isDifficulty ? n.toFixed(2) : int(n)
  const top = Math.max(...points.map(point => point.v))
  const max = Math.ceil(top / (isDifficulty ? 20 : 200)) * (isDifficulty ? 20 : 200)
  const y = (n: number) => 240 - (n / max) * 240
  const x = (i: number) => 8 + (i / (points.length - 1)) * 984
  const path = points.map((point, i) => i === 0 ? `M${x(i)},${y(point.v)}` : isDifficulty ? `H${x(i)}V${y(point.v)}` : `L${x(i)},${y(point.v)}`).join(' ')
  const first = points[0]
  const last = points[points.length - 1]
  return <div className="overflow-hidden rounded-panel border border-white/10 bg-surface/20">
    {dataset && <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(seriesDataset(dataset, metric, title, points))} />}
    <figure className="p-5 sm:p-7">
      <figcaption className="text-sm font-bold">{title} <span className="tabular text-xs font-normal text-subtle">· last {points.length} adjustments</span></figcaption>
      <p className="tabular mt-3 text-xl font-bold tracking-tight text-highlight">{value(first.v)} → {value(last.v)}{gap}<span className="text-sm font-semibold">{unit}</span></p>
      <p className="mt-2 text-xs leading-relaxed text-subtle">{isDifficulty ? 'Difficulty changes in steps, once every 2,016 blocks.' : 'Hashrate here is implied from difficulty and the time each period took. It is an estimate, not a count of machines.'} Vertical axis starts at zero.</p>
      <div className="mt-7 grid grid-cols-[3rem_minmax(0,1fr)] gap-3">
        <div className="tabular flex h-48 flex-col justify-between text-right text-[11px] text-subtle sm:h-56"><span>{int(max)}</span><span>{int(max / 2)}</span><span>0</span></div>
        <div className="min-w-0"><svg viewBox="0 0 1000 240" preserveAspectRatio="none" role="img" aria-label={`${title}. ${points.length} adjustments from ${first.date.slice(0, 10)} to ${last.date.slice(0, 10)}, from ${value(first.v)}${gap}${unit} to ${value(last.v)}${gap}${unit}. All values are in the table below.`} className="h-48 w-full overflow-visible sm:h-56">
          {[0, 120, 240].map(y => <line key={y} x1="0" y1={y} x2="1000" y2={y} className="stroke-white/10" strokeWidth="1" vectorEffect="non-scaling-stroke" />)}
          <path d={path} fill="none" className="stroke-chart" strokeWidth="2.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        </svg><div className="tabular mt-3 flex justify-between gap-3 text-[11px] text-subtle"><time dateTime={first.date}>{dateShort(first.date)}</time><time dateTime={last.date}>{dateShort(last.date)}</time></div></div>
      </div>
      <p className="mt-4 text-xs leading-[1.8] text-subtle">Unit: {unit === 'T' ? 'T, meaning trillion' : 'EH/s, exahashes per second'}. Source: Doefin data API, from the block at each adjustment. Retrieved <time dateTime={history.retrievedAt}>{dateShort(history.retrievedAt)}</time>.</p>
    </figure>
    <details className="border-t border-white/10"><summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-sm font-semibold text-highlight sm:px-7 [&::-webkit-details-marker]:hidden">Show all {points.length} adjustments<span aria-hidden="true">＋</span></summary><div>
      <table className={`${styles.seriesTable} tabular w-full text-left text-sm`}><caption className="sr-only">Every value in the chart above.</caption><thead className="bg-ink/25 text-xs text-subtle"><tr><th scope="col">Date</th><th scope="col">Block</th><th scope="col">{isDifficulty ? 'Difficulty' : 'Average hashrate'}</th><th scope="col">Change</th></tr></thead>
        <tbody>{[...points].reverse().map(point => <tr key={point.height} className="border-t border-white/10"><td><time dateTime={point.date}>{dateShort(point.date)}</time></td><td>{int(point.height)}</td><td>{value(point.v)}{gap}{unit}</td><td>{pct(point.changePct, 2)}</td></tr>)}</tbody>
      </table>
    </div></details>
  </div>
}

export function DataNext({ items }: { items: { href: string; label: string; note: string }[] }) {
  return <nav aria-label="Next steps" className="mt-12 grid gap-4 border-t border-white/10 pt-7 sm:grid-cols-2">{items.map(item => <Link key={item.href} href={item.href} className="group rounded-panel border border-white/10 p-5 hover:border-brand/40"><span className="flex items-center justify-between gap-3 text-sm font-bold text-highlight">{item.label}<Arrow className="h-4 w-4" /></span><span className="mt-3 block text-xs leading-[1.8] text-subtle">{item.note}</span></Link>)}</nav>
}
