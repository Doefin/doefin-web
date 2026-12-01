import Link from '@/components/routing/SiteLink'
import { Container } from '@/components/layout/Container'
import { Breadcrumbs } from '@/components/content/Breadcrumbs'
import { getForecastReport } from '@/content'
import { dateShort } from '@/lib/format'
import { jsonLd, publisherRef, seo } from '@/lib/seo'
import { site } from '@/lib/site'
import { Arrow } from './Arrow'

const title = 'Calculate forecast error: a worked example'
const description = 'Reproduce absolute error and mean absolute error on five synthetic difficulty-change pairs, then download the CSV to check the arithmetic.'
export const metadata = seo({ title, description, path: '/research/evaluating-a-forecast' })

const csvPath = '/research/evaluating-a-forecast/sample.csv'
const comparisonPath = '/research/difficulty-forecast-accuracy-2026'

export default function V3ForecastExample() {
  const report = getForecastReport()
  const first = report.rows[0]
  const errors = report.rows.map(row => Math.abs(row.observed - row.forecast))
  const sum = errors.reduce((total, error) => total + error, 0)
  const mae = sum / report.rows.length
  return <Container className="pb-14 pt-6 sm:pt-9">
    <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({ '@context': 'https://schema.org', '@type': 'Article', headline: title, description, mainEntityOfPage: `${site.url}/research/evaluating-a-forecast`, publisher: publisherRef })} />
    <div className="hidden sm:block"><Breadcrumbs schemaVersion="v3" items={[{ name: 'Research', href: '/research' }, { name: 'Forecast error calculation', href: '/research/evaluating-a-forecast' }]} /></div>
    <header className="mt-2 border-b border-white/10 pb-7 sm:mt-6 sm:pb-9">
      <Link href="/research" className="mb-4 inline-flex min-h-9 items-center gap-2 text-xs font-semibold text-highlight hover:underline"><span aria-hidden>←</span> All evaluation guides</Link>
      <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-highlight">Worked calculation</p>
      <h1 className="mt-3 max-w-3xl text-balance text-3xl font-extrabold leading-[1.15] tracking-[-0.035em] sm:text-[42px]">Calculate forecast error.</h1>
      <p className="mt-4 max-w-2xl text-base leading-relaxed text-subtle">Find the error for one forecast, repeat it for every pair, then calculate the mean. Use the CSV to reproduce the arithmetic.</p>
      <p className="mt-4 max-w-2xl text-xs leading-relaxed text-subtle"><span className="font-semibold text-caution">Synthetic example.</span> All {report.rows.length} pairs were made up for this exercise. Sample prepared <time dateTime={report.publishedAt}>{dateShort(report.publishedAt)}</time>.</p>
      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2"><a href="#first-error" className="inline-flex min-h-11 items-center gap-3 rounded-lg bg-brand px-4 text-sm font-bold text-white hover:bg-brandDeep">Start the calculation <span aria-hidden>↓</span></a><Link href={csvPath} prefetch={false} download="doefin-synthetic-forecast-sample.csv" className="inline-flex min-h-11 items-center gap-2 text-xs font-semibold text-highlight hover:underline">Download sample CSV <span aria-hidden>↓</span></Link></div>
    </header>

    <div className="mt-7 grid items-start gap-8 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-12">
      <aside className="hidden lg:sticky lg:top-28 lg:block"><nav aria-label="Calculation steps"><ol className="space-y-2">{[['first-error', 'Find one absolute error'], ['evidence', 'Check every pair'], ['mean-error', 'Calculate the mean']].map(([id, label], i) => <li key={id}><a href={'#' + id} className="flex min-h-11 gap-3 py-2 text-xs leading-relaxed text-subtle hover:text-highlight"><span className="tabular text-[10px] text-highlight">{String(i + 1).padStart(2, '0')}</span>{label}</a></li>)}</ol></nav><Link href={comparisonPath} className="mt-5 inline-flex min-h-11 items-center gap-2 border-t border-white/10 pt-4 text-xs font-semibold text-highlight hover:underline">Comparison criteria <Arrow className="h-4 w-4" /></Link></aside>
      <div className="min-w-0 max-w-[48rem]">
        <section id="first-error" aria-labelledby="first-error-title" className="scroll-mt-28">
          <p className="tabular text-[10px] font-bold uppercase tracking-[0.12em] text-highlight">Step 01 / One pair</p><h2 id="first-error-title" className="mt-2 text-2xl font-bold tracking-tight">Find the gap, ignoring its sign.</h2>
          <p className="mt-4 text-[15px] leading-relaxed text-subtle">The forecast and example outcome are difficulty changes in percent. Subtract the forecast from the example outcome and take the absolute value. Ignore any minus sign. The error is in percentage points (pp).</p>
          <div className="mt-5 overflow-hidden rounded-panel border border-white/10 bg-surface/40"><dl className="grid grid-cols-2 border-b border-white/10"><div className="border-r border-white/10 p-5"><dt className="text-xs text-subtle">{first.sample}: forecast</dt><dd className="tabular mt-2 text-2xl font-bold">{first.forecast.toFixed(1)}%</dd></div><div className="p-5"><dt className="text-xs text-subtle">Example outcome</dt><dd className="tabular mt-2 text-2xl font-bold">{first.observed.toFixed(1)}%</dd></div></dl><div className="p-5"><p className="text-xs font-semibold text-subtle">Absolute error</p><p className="tabular mt-3 text-xl font-extrabold tracking-tight text-highlight sm:text-2xl">|{first.observed.toFixed(1)} − {first.forecast.toFixed(1)}| = {errors[0].toFixed(1)} pp</p></div></div>
        </section>
        <section id="evidence" aria-labelledby="all-pairs-title" className="mt-9 scroll-mt-28 border-t border-white/10 pt-7">
          <p className="tabular text-[10px] font-bold uppercase tracking-[0.12em] text-highlight">Step 02 / The whole sample</p><h2 id="all-pairs-title" className="mt-2 text-2xl font-bold tracking-tight">Calculate the error for every pair.</h2><p className="mt-4 text-[15px] leading-relaxed text-subtle">Repeat the same subtraction for each row. Taking the absolute value keeps a forecast above its outcome from cancelling one below it.</p>
          <div className="mt-5 rounded-panel border border-white/10 bg-surface/35 p-4 sm:p-6"><table className="tabular w-full table-fixed border-collapse text-right text-xs sm:text-sm"><caption className="mb-5 text-left text-xs leading-relaxed text-subtle">All {report.rows.length} synthetic pairs · Forecast and example outcome in % · Error in pp</caption><thead className="text-[10px] leading-relaxed text-subtle sm:text-xs"><tr><th scope="col" className="w-[22%] pb-3 text-left font-semibold">Sample</th><th scope="col" className="pb-3 pr-2 font-semibold">Forecast<br />(%)</th><th scope="col" className="pb-3 pr-2 font-semibold">Example<br />outcome (%)</th><th scope="col" className="pb-3 font-semibold">Absolute<br />error (pp)</th></tr></thead><tbody>{report.rows.map((row, i) => <tr key={row.sample} className="border-t border-white/[0.07]"><th scope="row" className="py-3 text-left text-[11px] font-medium text-subtle sm:text-xs">{row.sample}</th><td className="py-3 pr-2">{row.forecast.toFixed(1)}</td><td className="py-3 pr-2">{row.observed.toFixed(1)}</td><td className="py-3 font-semibold text-highlight">{errors[i].toFixed(1)}</td></tr>)}</tbody></table></div>
        </section>
        <section id="mean-error" aria-labelledby="mean-error-title" className="mt-9 scroll-mt-28 border-t border-white/10 pt-7">
          <p className="tabular text-[10px] font-bold uppercase tracking-[0.12em] text-highlight">Step 03 / Average the errors</p><h2 id="mean-error-title" className="mt-2 text-2xl font-bold tracking-tight">Calculate mean absolute error.</h2><p className="mt-4 text-[15px] leading-relaxed text-subtle">Add the absolute errors and divide by the number of pairs. Mean absolute error (MAE) describes the average distance in this sample.</p>
          <div className="mt-5 rounded-panel border border-brand/25 bg-brand/5 p-5 sm:p-6"><p className="text-xs font-semibold text-subtle">MAE in this synthetic sample</p><p className="tabular mt-3 text-4xl font-extrabold tracking-tight text-highlight">{mae.toFixed(2)} <span className="text-lg">pp</span></p><p className="tabular mt-4 break-words text-xs leading-relaxed text-body">({errors.map(error => error.toFixed(1)).join(' + ')}) ÷ {report.rows.length} = {sum.toFixed(1)} ÷ {report.rows.length} = {mae.toFixed(2)} pp</p><p className="mt-3 text-xs leading-relaxed text-subtle">pp = percentage points. The values were made up, so this result does not measure any forecaster’s accuracy.</p><Link href={csvPath} prefetch={false} download="doefin-synthetic-forecast-sample.csv" className="mt-4 inline-flex min-h-11 items-center gap-2 text-xs font-bold text-highlight hover:underline">Check the numbers in the CSV <span aria-hidden>↓</span></Link></div>
        </section>
        <section aria-labelledby="interpretation-title" className="mt-9 border-t border-white/10 pt-7"><h2 id="interpretation-title" className="text-2xl font-bold tracking-tight">What the result can tell you.</h2><p className="mt-4 text-[15px] leading-relaxed text-subtle">{report.summary}</p><div className="mt-5 space-y-5">{report.findings.map(item => <div key={item.title}><h3 className="text-sm font-bold text-body">{item.title}</h3><p className="mt-2 text-sm leading-relaxed text-subtle">{item.body}</p></div>)}</div><details className="mt-6 rounded-xl border border-white/10 bg-surface/30 p-4"><summary className="min-h-6 cursor-pointer text-sm font-semibold">Limits and provenance</summary><p className="mt-4 text-sm leading-relaxed text-subtle">The five pairs do not come from a live model, an observation period or a historical source.</p><p className="mt-4 text-sm leading-relaxed text-subtle">A measured report needs forecast timestamps, observation block heights, the model version, the full evaluation period and a baseline for comparison. This sample does not test forecast ranges or performance across market conditions.</p></details></section>
        <nav aria-label="Continue evaluating forecasts" className="mt-8 border-t border-white/10 pt-5"><ul className="space-y-2"><li><Link href={comparisonPath} className="inline-flex min-h-11 items-center gap-2 text-xs font-semibold text-highlight hover:underline">Check whether a comparison is fair <Arrow className="h-4 w-4" /></Link></li><li><Link href="/research/evaluating-a-forecast" className="inline-flex min-h-11 items-center gap-2 text-xs font-semibold text-highlight hover:underline">Read accuracy metrics <Arrow className="h-4 w-4" /></Link></li><li><Link href="/methodology/difficulty-index" className="inline-flex min-h-11 items-center gap-2 text-xs font-semibold text-highlight hover:underline">Inspect the forecast methodology <Arrow className="h-4 w-4" /></Link></li></ul></nav>
      </div>
    </div>
  </Container>
}
