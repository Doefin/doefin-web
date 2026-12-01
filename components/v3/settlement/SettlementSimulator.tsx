'use client'

import { useId, useState } from 'react'

/**
 * Move the difficulty at the specified block against a threshold and see which side wins,
 * what each side receives and the gross result. Yes wins only above the threshold; a
 * reading equal to it is a No win, as the contract settles. Defaults render on the server.
 */
const fmtT = (n: number) => `${n.toFixed(2)}T`
const cb = (n: number) => `${n.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 4 })} cbBTC`
const signed = (n: number) => `${n >= 0 ? '+' : '−'}${cb(Math.abs(n))}`
const pct = (n: number) => `${n >= 0 ? '+' : '−'}${Math.abs(n).toFixed(0)}%`

function Slider({ label, value, min, max, step, onChange, display }: { label: string; value: number; min: number; max: number; step: number; onChange: (n: number) => void; display: string }) {
  const id = useId()
  return <div>
    <div className="flex items-baseline justify-between gap-4"><label htmlFor={id} className="text-xs font-semibold text-subtle">{label}</label><span className="tabular text-sm font-bold text-body">{display}</span></div>
    <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={event => onChange(Number(event.target.value))} className="mt-3 w-full accent-brand" />
  </div>
}

function Holder({ side, paid, wins, shares }: { side: 'Yes' | 'No'; paid: number; wins: boolean; shares: number }) {
  const received = wins ? shares : 0
  const result = received - paid
  return <div className={`rounded-xl border p-5 ${wins ? 'border-brand/60 bg-white/[0.04]' : 'border-white/10 bg-ink/40'}`}>
    <div className="flex items-center justify-between gap-3"><p className="text-sm font-bold text-body">{side} holder</p><span className={`rounded-md px-2 py-1 text-[11px] font-bold uppercase tracking-[0.1em] ${wins ? 'bg-brand/20 text-highlight' : 'bg-white/5 text-subtle'}`}>{wins ? 'Wins' : 'Loses'}</span></div>
    <dl className="tabular mt-4 grid gap-2 text-sm">
      <div className="flex justify-between gap-4"><dt className="text-subtle">Paid</dt><dd className="font-semibold">{cb(paid)}</dd></div>
      <div className="flex justify-between gap-4"><dt className="text-subtle">Receives at settlement</dt><dd className="font-semibold">{received ? cb(received) : 'Nothing'}</dd></div>
      <div className="flex justify-between gap-4 border-t border-white/10 pt-2"><dt className="text-subtle">Gross result</dt><dd className={`font-extrabold ${result >= 0 ? 'text-up' : 'text-down'}`}>{signed(result)} <span className="font-semibold">({pct(result / paid * 100)})</span></dd></div>
    </dl>
  </div>
}

export function SettlementSimulator({ initialThreshold, live }: { initialThreshold: number; live: boolean }) {
  const [threshold, setThreshold] = useState(initialThreshold)
  const [observed, setObserved] = useState(Math.round(initialThreshold * 1.02 * 100) / 100)
  const [yesPrice, setYesPrice] = useState(0.4)
  const [shares, setShares] = useState(10)
  const lo = Math.round(threshold * 0.85 * 100) / 100, hi = Math.round(threshold * 1.15 * 100) / 100
  const reading = Math.min(hi, Math.max(lo, observed))
  const yesWins = reading > threshold
  const equal = reading === threshold
  const x = (d: number) => ((d - lo) / (hi - lo)) * 1000
  const noPrice = Math.round((1 - yesPrice) * 100) / 100
  const changeThreshold = (value: number) => { setThreshold(value); setObserved(o => Math.min(value * 1.15, Math.max(value * 0.85, o))) }
  return <div className="rounded-panel border border-white/10 bg-surface/30 p-5 sm:p-7">
    <div className="grid gap-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
      <div className="grid content-start gap-6">
        <Slider label="Threshold" value={threshold} min={Math.round(initialThreshold * 0.8)} max={Math.round(initialThreshold * 1.2)} step={0.5} onChange={changeThreshold} display={fmtT(threshold)} />
        <div>
          <Slider label="Difficulty at the specified block" value={reading} min={lo} max={hi} step={0.01} onChange={setObserved} display={fmtT(reading)} />
          <button type="button" onClick={() => setObserved(threshold)} className="mt-3 inline-flex min-h-10 items-center rounded-lg border border-white/15 px-3 text-xs font-semibold text-highlight hover:border-brand/40">Set it equal to the threshold</button>
        </div>
        <Slider label="Price of a Yes share (illustrative)" value={yesPrice} min={0.01} max={0.99} step={0.01} onChange={setYesPrice} display={`${yesPrice.toFixed(2)} (No ${noPrice.toFixed(2)})`} />
        <Slider label="Shares on each side" value={shares} min={1} max={100} step={1} onChange={setShares} display={String(shares)} />
      </div>
      <div aria-live="polite">
        <figure>
          <svg viewBox="0 0 1000 96" role="img" aria-label={`Difficulty ${fmtT(reading)} against a ${fmtT(threshold)} threshold: ${yesWins ? 'Yes' : 'No'} wins.`} className="h-auto w-full overflow-visible">
            <rect x="0" y="24" width={x(threshold)} height="40" rx="6" className={yesWins ? 'fill-white/[0.04]' : 'fill-brand/25'} />
            <rect x={x(threshold)} y="24" width={1000 - x(threshold)} height="40" rx="6" className={yesWins ? 'fill-brand/25' : 'fill-white/[0.04]'} />
            <line x1={x(threshold)} x2={x(threshold)} y1="12" y2="76" className="stroke-body" strokeWidth="2" />
            <circle cx={x(reading)} cy="44" r="11" className="fill-highlight stroke-ink" strokeWidth="3" />
          </svg>
          <figcaption className="tabular mt-2 flex justify-between gap-4 text-xs text-subtle"><span>At or below {fmtT(threshold)}: No wins</span><span>Above {fmtT(threshold)}: Yes wins</span></figcaption>
        </figure>
        <p className="mt-5 text-base font-semibold leading-relaxed text-body">{equal ? <>Difficulty equals the threshold, {fmtT(threshold)}. No wins: Yes pays only above it.</> : <>Difficulty of {fmtT(reading)} is {yesWins ? 'above' : 'below'} the {fmtT(threshold)} threshold. {yesWins ? 'Yes' : 'No'} wins.</>}</p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <Holder side="Yes" paid={shares * yesPrice} wins={yesWins} shares={shares} />
          <Holder side="No" paid={shares * noPrice} wins={!yesWins} shares={shares} />
        </div>
        <p className="mt-4 text-xs leading-relaxed text-subtle">A winning share pays 1 cbBTC however far difficulty moves past the threshold. A losing share pays nothing.</p>
      </div>
    </div>
    <p className="mt-6 border-t border-white/10 pt-4 text-[11px] leading-[1.8] text-subtle">{live ? `The threshold starts at today's difficulty, ${fmtT(initialThreshold)}.` : `Example threshold ${fmtT(initialThreshold)}; the live reading is delayed.`} Illustrative prices: here Yes and No add up to 1; on the order book each side has its own price. Gross, before fees. A payout includes the amount paid; it is not all profit.</p>
  </div>
}
