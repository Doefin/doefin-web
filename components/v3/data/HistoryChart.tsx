/**
 * A full-history chart on a logarithmic scale, drawn on the server. Bitcoin's difficulty and
 * hashrate grew by more than ten orders of magnitude, so a linear axis would hide every year
 * before the last few. The figure is enhancement only: its caption carries the numbers, and
 * the page's tables and files carry every value.
 */
type Point = { time: number; value: number }

const WIDTH = 1000
const HEIGHT = 260

const DEFAULT_LABELS: Record<number, string> = { 0: '1', 3: '1K', 6: '1M', 9: '1G', 12: '1T', 15: '1P', 18: '1E', 21: '1Z' }

export function HistoryChart({ points, step = false, label, unitNote, caption, labels = DEFAULT_LABELS }: {
  points: Point[]
  step?: boolean
  /** Axis labels by power of ten, for the powers that are multiples of 3. */
  labels?: Record<number, string>
  label: string
  unitNote: string
  caption: string
}) {
  const usable = points.filter(point => point.value > 0 && Number.isFinite(point.value))
  if (usable.length < 2) return null
  const first = usable[0].time
  const last = usable[usable.length - 1].time
  const logs = usable.map(point => Math.log10(point.value))
  // The axis spans the data, padded to whole powers of ten; gridlines fall on every third power.
  const low = Math.floor(Math.min(...logs))
  const high = Math.max(Math.ceil(Math.max(...logs)), low + 1)
  const x = (time: number) => ((time - first) / (last - first)) * WIDTH
  const y = (value: number) => HEIGHT - ((Math.log10(value) - low) / (high - low)) * HEIGHT
  const path = usable.map((point, i) => {
    const px = x(point.time).toFixed(1)
    const py = y(point.value).toFixed(1)
    return i === 0 ? `M${px},${py}` : step ? `H${px}V${py}` : `L${px},${py}`
  }).join('')
  const powers = Array.from({ length: high - low + 1 }, (_, i) => low + i).filter(power => power % 3 === 0)
  const firstYear = new Date(first).getUTCFullYear()
  const lastYear = new Date(last).getUTCFullYear()
  const years = Array.from({ length: lastYear - firstYear }, (_, i) => firstYear + 1 + i).filter(year => (year - firstYear) % 2 === 1 || lastYear - firstYear < 8)

  return <figure className="rounded-panel border border-white/10 bg-surface/20 p-5 sm:p-7">
    <figcaption className="text-sm font-bold">{label}</figcaption>
    <p className="mt-2 max-w-3xl text-xs leading-[1.8] text-subtle">{caption}</p>
    <div className="mt-6 grid grid-cols-[3.25rem_minmax(0,1fr)] gap-3">
      <div className="tabular relative h-52 text-right text-[11px] text-subtle sm:h-64" aria-hidden="true">
        {powers.map(power => <span key={power} className="absolute right-0 -translate-y-1/2" style={{ top: `${(1 - (power - low) / (high - low)) * 100}%` }}>{labels[power] ?? `1e${power}`}</span>)}
      </div>
      <div className="min-w-0">
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="none" role="img" aria-label={`${label}. ${caption}`} className="h-52 w-full overflow-visible sm:h-64">
          {powers.map(power => <line key={power} x1="0" x2={WIDTH} y1={y(10 ** power)} y2={y(10 ** power)} className="stroke-white/10" strokeWidth="1" vectorEffect="non-scaling-stroke" />)}
          <path d={path} fill="none" className="stroke-chart" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        </svg>
        <div className="tabular relative mt-2 h-4 text-[11px] text-subtle" aria-hidden="true">
          {years.map(year => <span key={year} className="absolute -translate-x-1/2" style={{ left: `${(x(Date.UTC(year, 0, 1)) / WIDTH) * 100}%` }}>{year}</span>)}
        </div>
      </div>
    </div>
    <p className="mt-4 text-xs leading-[1.8] text-subtle">{unitNote} Logarithmic scale: each gridline is 1,000 times the one below it.</p>
  </figure>
}
