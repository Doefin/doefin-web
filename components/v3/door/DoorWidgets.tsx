'use client'

import { useId, useState, type ReactNode } from 'react'
import { afterChange, btcPerDays, btcPerEpoch, hedgedOutcomes, share, subsidyAt } from '@/lib/door-math'

/**
 * The small interactive piece on each audience page: two or three inputs and the result,
 * rendered on the server with its defaults so the numbers are in the HTML. Each links out
 * to the full tool rather than becoming one.
 */
/** Live difficulty, or null when the reading is late: the widgets that need it then say Data delayed. */
export type DoorDifficulty = { diffT: number; block: number } | null

const btc = (n: number) => `${n.toLocaleString('en-GB', { minimumFractionDigits: n < 0.1 ? 4 : 2, maximumFractionDigits: n < 0.1 ? 4 : 2 })} BTC`
const pct = (n: number, digits = 1) => `${n.toLocaleString('en-GB', { maximumFractionDigits: digits, minimumFractionDigits: digits })}%`
const price = (n: number) => n.toFixed(2)

function Slider({ label, value, min, max, step, onChange, format }: { label: string; value: number; min: number; max: number; step: number; onChange: (n: number) => void; format: (n: number) => string }) {
  const id = useId()
  return <div>
    <div className="flex items-baseline justify-between gap-4"><label htmlFor={id} className="text-xs font-semibold text-subtle">{label}</label><span className="tabular text-sm font-bold text-body">{format(value)}</span></div>
    <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={event => onChange(Number(event.target.value))} className="mt-3 w-full accent-brand" />
  </div>
}

function Result({ label, value, note, tone }: { label: string; value: string; note?: ReactNode; tone?: 'up' | 'down' }) {
  return <div className="rounded-xl border border-white/10 bg-ink/40 p-4">
    <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-subtle">{label}</p>
    <p className={`tabular mt-2 text-xl font-extrabold tracking-[-0.02em] ${tone === 'up' ? 'text-up' : tone === 'down' ? 'text-down' : 'text-body'}`}>{value}</p>
    {note && <p className="mt-1 text-xs leading-relaxed text-subtle">{note}</p>}
  </div>
}

function Basis({ difficulty, children }: { difficulty?: NonNullable<DoorDifficulty>; children?: ReactNode }) {
  return <p className="mt-5 border-t border-white/10 pt-4 text-[11px] leading-[1.8] text-subtle">
    {difficulty ? <>{`Starts from current difficulty, ${difficulty.diffT.toFixed(2)}T at block ${difficulty.block.toLocaleString('en-US')}. Block subsidy only (${subsidyAt(difficulty.block)} BTC a block at this height, lower after a halving), full uptime, ten-minute blocks. `}</> : null}{children}
  </p>
}

/** Shown instead of figures when the live difficulty reading is late. Never a substitute value. */
function Delayed() {
  return <div className={panel}><div role="status" className="lg:col-span-2">
    <p className="text-sm font-bold text-body">Data delayed</p>
    <p className="mt-2 text-xs leading-relaxed text-subtle">The live difficulty reading is late, so this example shows no figures. They come back with the next reading.</p>
  </div></div>
}

const panel = 'grid gap-6 rounded-panel border border-white/10 bg-surface/30 p-5 sm:p-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]'

/** Mining companies: the BTC a difficulty rise takes from the fleet, and a position sized to pay it back. */
export function FleetShortfall({ difficulty }: { difficulty: DoorDifficulty }) {
  const [fleet, setFleet] = useState(5)
  const [rise, setRise] = useState(5)
  const [p, setP] = useState(0.3)
  if (!difficulty) return <Delayed />
  const now = btcPerEpoch(fleet, difficulty.diffT, difficulty.block)
  const outcome = hedgedOutcomes(now, rise, p)
  const { after, shortfall, position } = outcome
  const threshold = difficulty.diffT * (1 + rise / 100)
  return <div className={panel}>
    <div className="grid content-start gap-6">
      <Slider label="Fleet hashrate" value={fleet} min={0.5} max={50} step={0.5} onChange={setFleet} format={v => `${v} EH/s`} />
      <Slider label="Difficulty rise" value={rise} min={1} max={20} step={1} onChange={setRise} format={v => `+${v}%`} />
      <Slider label="Share price (illustrative)" value={p} min={0.05} max={0.95} step={0.01} onChange={setP} format={price} />
    </div>
    <div aria-live="polite">
      <div className="grid gap-3 sm:grid-cols-2">
        <Result label="Expected per epoch now" value={btc(now)} />
        <Result label={`After a ${rise}% rise`} value={btc(after)} note={<>Shortfall {btc(shortfall)}: 1 ÷ {(1 + rise / 100).toFixed(2)} − 1 = −{pct((1 - 1 / (1 + rise / 100)) * 100, 2)}</>} />
        <Result label="If difficulty ends just above the threshold" value={btc(outcome.aboveThreshold)} note={<>Production {btc(after)}, plus a payout of {btc(position.shares)} from {position.shares.toFixed(2)} shares, less the {btc(position.cost)} paid. A larger rise lowers production further.</>} />
        <Result label="If it ends at or below the threshold" value={`${btc(outcome.atOrBelowWorst)} to ${btc(outcome.atOrBelowBest)}`} note={<>The shares pay nothing. Production is {btc(after)} if difficulty ends at the threshold and {btc(now)} if it does not rise, less the {btc(position.cost)} paid.</>} />
      </div>
      <p className="mt-4 text-xs leading-relaxed text-subtle">The threshold is <strong className="tabular text-body">{threshold.toFixed(2)}T</strong>, current difficulty plus {rise}%. Yes pays only if difficulty ends above it. The position costs <strong className="tabular text-body">{btc(position.cost)}</strong> at {price(p)} a share, and both outcomes above take it off. It does not cover uptime, energy costs or the BTC price.</p>
      <Basis difficulty={difficulty}>Illustrative, before trading fees. A payout includes the amount paid; it is not all profit.</Basis>
    </div>
  </div>
}

/** Independent miners: a view on difficulty, as a position with its payout and its loss. */
export function ViewPosition() {
  const [side, setSide] = useState<'above' | 'below'>('above')
  const [p, setP] = useState(0.4)
  const [amount, setAmount] = useState(0.01)
  const s = share(p, amount)
  return <div className={panel}>
    <div className="grid content-start gap-6">
      <fieldset><legend className="text-xs font-semibold text-subtle">Your view on difficulty at the specified block</legend>
        <div className="mt-3 grid grid-cols-2 gap-2">{([['above', 'Above the threshold (Yes)'], ['below', 'At or below (No)']] as const).map(([value, label]) => <label key={value} className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border px-3 text-xs font-semibold ${side === value ? 'border-brand/70 bg-white/[0.04] text-body' : 'border-white/10 text-subtle'}`}><input type="radio" name="view-side" value={value} checked={side === value} onChange={() => setSide(value)} className="accent-brand" />{label}</label>)}</div>
      </fieldset>
      <Slider label="Price of a share (illustrative)" value={p} min={0.05} max={0.95} step={0.01} onChange={setP} format={price} />
      <Slider label="Amount you spend" value={amount} min={0.001} max={0.1} step={0.001} onChange={setAmount} format={v => `${v.toFixed(3)} cbBTC`} />
    </div>
    <div aria-live="polite">
      <div className="grid gap-3 sm:grid-cols-2">
        <Result label="Shares" value={s.shares.toFixed(4)} note={`${amount.toFixed(3)} ÷ ${price(p)}`} />
        <Result label="Market-implied probability" value={pct(p * 100, 0)} note={`The ${side === 'above' ? 'Yes' : 'No'} price, read as a probability`} />
        <Result label={side === 'above' ? 'If difficulty ends above' : 'If it ends at or below'} value={`${s.payoutIfRight.toFixed(4)} cbBTC`} tone="up" note={<>Gross {pct(s.returnIfRight * 100, 0)}: (1 − {price(p)}) ÷ {price(p)}</>} />
        <Result label="If you are wrong" value={`−${amount.toFixed(3)} cbBTC`} tone="down" note="You lose the amount paid" />
      </div>
      <Basis>Illustrative, gross, before fees. A payout includes the amount paid; it is not all profit. You can sell shares before settlement if there are orders on the other side.</Basis>
    </div>
  </div>
}

/** Pools and hosting: the BTC a pool's clients are expected to lose per epoch as difficulty rises. */
export function PoolExposure({ difficulty }: { difficulty: DoorDifficulty }) {
  const [pool, setPool] = useState(20)
  if (!difficulty) return <Delayed />
  const now = btcPerEpoch(pool, difficulty.diffT, difficulty.block)
  return <div className={panel}>
    <div className="grid content-start gap-6">
      <Slider label="Hashrate your clients point at you" value={pool} min={1} max={200} step={1} onChange={setPool} format={v => `${v} EH/s`} />
      <Result label="Their expected production per epoch" value={btc(now)} note="All clients together, at today's difficulty" />
    </div>
    <div aria-live="polite">
      <table className="tabular w-full text-left text-sm"><caption className="mb-3 text-left text-xs font-semibold text-subtle">What a rise takes from your clients, per epoch</caption>
        <thead className="text-xs text-subtle"><tr><th scope="col" className="pb-2 font-semibold">Difficulty rise</th><th scope="col" className="pb-2 font-semibold">Expected BTC lost</th><th scope="col" className="pb-2 font-semibold">Change</th></tr></thead>
        <tbody>{[1, 5, 10].map(rise => <tr key={rise} className="border-t border-white/10"><td className="py-3">+{rise}%</td><td className="py-3 font-bold">{btc(now - afterChange(now, rise))}</td><td className="py-3 text-subtle">−{pct((1 - 1 / (1 + rise / 100)) * 100, 2)}</td></tr>)}</tbody>
      </table>
      <Basis difficulty={difficulty}>At the same hashrate, all else equal: 1 ÷ (1 + rise) − 1.</Basis>
    </div>
  </div>
}

/** Funds and desks: a price as a probability, set against your own. */
export function PriceView() {
  const [p, setP] = useState(0.7)
  const [q, setQ] = useState(0.8)
  const gap = (q - p) * 100
  return <div className={panel}>
    <div className="grid content-start gap-6">
      <Slider label="Market price of a Yes share" value={p} min={0.05} max={0.95} step={0.01} onChange={setP} format={price} />
      <Slider label="Your probability that Yes wins" value={q} min={0.05} max={0.95} step={0.01} onChange={setQ} format={v => pct(v * 100, 0)} />
    </div>
    <div aria-live="polite">
      <div className="grid gap-3 sm:grid-cols-2">
        <Result label="Market-implied probability" value={pct(p * 100, 0)} note={`A price of ${price(p)} per share that pays 1`} />
        <Result label="Your view against the market" value={`${gap >= 0 ? '+' : '−'}${Math.abs(gap).toFixed(0)} points`} note={gap > 0 ? 'You rate Yes higher than the market does' : gap < 0 ? 'You rate Yes lower: the No side is priced at ' + price(1 - p) : 'You agree with the market'} />
        <Result label="If Yes wins" value={`+${pct((1 - p) / p * 100, 0)}`} tone="up" note={<>Gross: (1 − {price(p)}) ÷ {price(p)}</>} />
        <Result label="If Yes loses" value="−100%" tone="down" note="Of the amount paid" />
      </div>
      <Basis>Illustrative, gross, before fees. A payout includes the amount paid; it is not all profit. A price is not a quote for your size.</Basis>
    </div>
  </div>
}

/** Lenders: a borrower's expected production against its monthly repayment as difficulty moves. */
export function BorrowerCoverage({ difficulty }: { difficulty: DoorDifficulty }) {
  const [fleet, setFleet] = useState(2)
  const [repayment, setRepayment] = useState(20)
  const [change, setChange] = useState(10)
  if (!difficulty) return <Delayed />
  const now = btcPerDays(fleet, difficulty.diffT, 30, difficulty.block)
  const after = afterChange(now, change)
  return <div className={panel}>
    <div className="grid content-start gap-6">
      <Slider label="Borrower's fleet" value={fleet} min={0.2} max={20} step={0.1} onChange={setFleet} format={v => `${v.toFixed(1)} EH/s`} />
      <Slider label="Monthly repayment" value={repayment} min={1} max={200} step={1} onChange={setRepayment} format={v => `${v} BTC`} />
      <Slider label="Difficulty change" value={change} min={-10} max={30} step={1} onChange={setChange} format={v => `${v > 0 ? '+' : ''}${v}%`} />
    </div>
    <div aria-live="polite">
      <div className="grid gap-3 sm:grid-cols-2">
        <Result label="Expected production, 30 days" value={btc(now)} note={`Estimated coverage ${(now / repayment).toFixed(2)}× the repayment`} />
        <Result label={`After a ${change > 0 ? '+' : ''}${change}% change`} value={btc(after)} tone={after < repayment ? 'down' : undefined} note={`Estimated coverage ${(after / repayment).toFixed(2)}×${after < repayment ? ': short of the repayment' : ''}`} />
      </div>
      <p className="mt-4 text-xs leading-relaxed text-subtle">A difficulty position may offset part of the change. It does not cover every risk in a mining business or a loan: uptime, energy costs and the BTC price stay outside it.</p>
      <Basis difficulty={difficulty}>At the same hashrate, all else equal.</Basis>
    </div>
  </div>
}

/** Media: copy the citation line for the latest figure. */
export function CopyCitation({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  return <div className="rounded-xl border border-white/10 bg-ink/40 p-4">
    <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-subtle">Cite this figure</p>
    <p className="mt-2 text-sm leading-relaxed text-body">{text}</p>
    <button type="button" onClick={() => { void navigator.clipboard?.writeText(text).then(() => setCopied(true)) }} className="mt-3 inline-flex min-h-10 items-center rounded-lg border border-white/15 px-3 text-xs font-semibold text-highlight hover:border-brand/40">{copied ? 'Copied' : 'Copy the citation'}</button>
  </div>
}
