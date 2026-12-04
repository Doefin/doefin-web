'use client'

import { useMemo } from 'react'
import { CashPositionChart } from './CashPositionChart'
import { useCalculatorMeasurement } from '@/components/v3/Measurement'
import { useSiteVersion } from '@/components/routing/SiteVersionContext'
import { fleetEconomicsToday, fleetPaybackDefaults as DEFAULTS, halvingMonth, simulateFleetPayback } from '@/lib/fleet-payback'
import { nextHalvingBlock } from '@/lib/difficulty-impact'
import { difficultyNoteFor, feeNoteFor, formatUsd, priceNoteFor, type LiveInputs } from '@/lib/live-inputs'
import {
  InputSection,
  Hint,
  Presets,
  Readout,
  Slider,
  SummaryRows,
  ToolShell,
  matchPreset,
  useUrlState,
} from './toolkit'
import { hintFor, presetsFor, resultHintFor } from '@/content/tool-micro'

/**
 * Fleet payback under a range of difficulty paths rather than one fixed assumption.
 *
 * The point of the tool is the comparison, not the central number: most calculators
 * hard-code a single monthly growth rate, and over a two-year horizon a small error
 * in it moves the payback date by months.
 *
 * The block reward follows the block height, so a horizon that crosses a halving earns
 * half the subsidy after it. Starting difficulty, block, fees and the BTC price start
 * from live readings when the page has them, and from labelled samples otherwise.
 */
const SLUG = 'fleet-payback'
const BOUNDS = { th: [100, 20000], jPerTh: [12, 40], power: [0.02, 0.15], capex: [5000, 2000000], price: [20000, 200000], diffT: [1, 1000], growth: [0, 8], months: [2, 120], fees: [0, 0.5], poolFee: [0, 10], uptime: [50, 100], block: [0, 10_000_000] } as const

/** Live readings, read on the server, replace the stored samples when present. */
export function livePaybackDefaults(live?: LiveInputs) {
  return {
    ...DEFAULTS,
    ...(live?.difficulty ? { diffT: live.difficulty.diffT, block: live.difficulty.block } : {}),
    ...(live?.fee ? { fees: live.fee.btc } : {}),
    ...(live?.price ? { price: live.price.usd } : {}),
  }
}

export function PaybackModel({ enhanced = false, nextStep, live }: { enhanced?: boolean; nextStep?: React.ReactNode; live?: LiveInputs }) {
  const isV3 = useSiteVersion() === 'v3'
  const defaults = useMemo(() => livePaybackDefaults(live), [live])
  const [v, writeV] = useUrlState(defaults, enhanced ? BOUNDS : undefined)
  const presets = presetsFor(SLUG)

  const runs = useMemo(() => {
    const low = simulateFleetPayback(v, Math.max(0, v.growth - 2))
    const mid = simulateFleetPayback(v, v.growth)
    const high = simulateFleetPayback(v, v.growth + 3)
    return { low, mid, high }
  }, [v])
  const today = useMemo(() => fleetEconomicsToday(v), [v])
  const halving = halvingMonth(v)
  const halvingBlock = nextHalvingBlock(v.block)

  const measurement = useCalculatorMeasurement(SLUG, Object.values(v).every(Number.isFinite) && v.diffT > 0 && [runs.low, runs.mid, runs.high].every(run => Number.isFinite(run.final) && Number.isFinite(run.powerDay)), isV3)
  const setV = (next: typeof v) => {
    if (Object.keys(v).some(key => next[key as keyof typeof v] !== v[key as keyof typeof v])) measurement.markInputChange()
    writeV(next)
  }
  const sampleV = (next: typeof v, source: 'sample' | 'example' = 'sample') => { measurement.markSample(source); writeV(next) }

  const label = (m: number | null) => (m === null ? `not reached in ${v.months} months` : `${m} months`)
  const offLabel = (m: number | null) => (m === null ? 'never' : `month ${m}`)
  const usd = (n: number) => formatUsd(n)
  const lowGrowth = Math.max(0, v.growth - 2), highGrowth = v.growth + 3

  return (
    <>
      <ToolShell
        preciseInputs={enhanced}
        onReset={() => sampleV(defaults)}
        mobileResult={<span><strong>{label(runs.mid.paybackMonth)}</strong> <small>central payback</small></span>}
        inputs={
          <>
            {presets.length ? (
              <Presets
                items={presets}
                onPick={(vals) => sampleV({ ...defaults, ...vals } as typeof DEFAULTS, 'example')}
                activeName={matchPreset(v, defaults, presets)}
              />
            ) : null}

            <InputSection number="01" title="Fleet specifications" description="Enter the fleet’s hashrate and efficiency for the same operating mode.">
<Slider id="th" label="Fleet hashrate" unit="TH/s" value={v.th} min={100} max={20000} step={50}
                onChange={(n) => setV({ ...v, th: n })} format={(n) => n.toLocaleString('en-US')}
                hint={hintFor(SLUG, "Fleet hashrate")} />
<Slider id="jPerTh" label="Efficiency" unit="J/TH" value={v.jPerTh} min={12} max={40} step={0.5}
                onChange={(n) => setV({ ...v, jPerTh: n })} format={(n) => n.toFixed(1)}
                hint={hintFor(SLUG, "Efficiency")} />
<Slider id="uptime" label="Uptime" unit="% of hours" value={v.uptime} min={50} max={100} step={0.5}
                onChange={(n) => setV({ ...v, uptime: n })} format={(n) => n.toFixed(1)}
                hint={hintFor(SLUG, "Uptime")} />
            </InputSection>
            <InputSection number="02" title="Cost assumptions" description="Enter the power rate, the pool fee and the amount paid up front.">
<Slider id="power" label="All-in power cost" unit="$/kWh" value={v.power} min={0.02} max={0.15} step={0.001}
                onChange={(n) => setV({ ...v, power: n })} format={(n) => n.toFixed(3)}
                hint={hintFor(SLUG, "All-in power cost")} />
<Slider id="poolFee" label="Pool fee" unit="% of revenue" value={v.poolFee} min={0} max={10} step={0.1}
                onChange={(n) => setV({ ...v, poolFee: n })} format={(n) => n.toFixed(1)}
                hint={hintFor(SLUG, "Pool fee")} />
<Slider id="capex" label="What you paid up front" unit="USD" value={v.capex} min={5000} max={2000000} step={1000}
                onChange={(n) => setV({ ...v, capex: n })} format={(n) => `$${(n / 1000).toFixed(0)}k`}
                hint={hintFor(SLUG, "What you paid up front")} />
            </InputSection>
            <InputSection number="03" title="Market & model horizon" description="Set the starting point and the period you want to test.">
<div><Slider id="price" label="Bitcoin price" unit="USD" value={v.price} min={20000} max={200000} step={1}
                onChange={(n) => setV({ ...v, price: n })} format={(n) => `$${(n / 1000).toFixed(0)}k`}
                hint={hintFor(SLUG, "Bitcoin price")} />
              <p className="mt-2 text-xs leading-relaxed text-subtle">{priceNoteFor(v.price, live)}</p></div>
<div><Slider id="fees" label="Transaction fees" unit="BTC / block" value={v.fees} min={0} max={0.5} step={0.001}
                onChange={(n) => setV({ ...v, fees: n })} format={(n) => n.toFixed(3)}
                hint={hintFor(SLUG, "Transaction fees")} />
              <p className="mt-2 text-xs leading-relaxed text-subtle">{feeNoteFor(v.fees, live)}</p></div>
<Slider id="growth" label="Difficulty growth guess" unit="% per month" value={v.growth} min={0} max={8} step={0.1}
                  onChange={(n) => setV({ ...v, growth: n })} format={(n) => n.toFixed(1)}
                  hint={hintFor(SLUG, "Difficulty growth guess")} />
<div><Slider id="diffT" label="Starting difficulty" unit="T" value={v.diffT} min={1} max={1000} step={0.01} onChange={n => setV({ ...v, diffT: n })} />
              <p className="mt-2 text-xs leading-relaxed text-subtle">{difficultyNoteFor(v.diffT, live, DEFAULTS.diffT)}{live?.difficulty && v.block === live.difficulty.block ? null : <> The model starts at block {v.block.toLocaleString('en-US')}{live?.difficulty ? '' : ', a sample'}.</>}</p></div>
<Slider id="months" label="Model horizon" unit="months" value={v.months} min={2} max={120} step={1} onChange={n => setV({ ...v, months: n })} />
            </InputSection>
          </>
        }
        summary={
          <>
            <h2 className="text-xs font-bold uppercase tracking-[0.12em] text-muted">Payback</h2>
            <p ref={measurement.resultRef} className="tabular mt-3 text-4xl font-extrabold tracking-[-0.03em] text-brand">
              {label(runs.mid.paybackMonth)}
            </p>
            <p className="tabular mt-1 text-sm text-muted">
              at {v.growth.toFixed(1)}% monthly difficulty growth
            </p>
            {resultHintFor(SLUG, 'Payback') ? (
              <Hint label="What this means">
                <p>{resultHintFor(SLUG, 'Payback')}</p>
              </Hint>
            ) : null}

            <CashPositionChart series={runs.mid.series} capex={v.capex} months={v.months} />

            <Readout>
              With {v.growth.toFixed(1)}% monthly difficulty growth, the model {runs.mid.paybackMonth === null
                ? <>does not recover the {usd(v.capex)} outlay within {v.months} months.</>
                : <>recovers the {usd(v.capex)} outlay in month <strong>{runs.mid.paybackMonth}</strong>.</>}
              {halving === null ? null : <> The block reward halves in month {halving}, at block {halvingBlock.toLocaleString('en-US')}.</>}
              {runs.mid.switchedOffFrom === null ? null : <> From month {runs.mid.switchedOffFrom}, power costs more than the BTC mined, so the model switches the fleet off.</>}
              {' '}These are scenarios, not forecasts. Costs outside the inputs are excluded.
            </Readout>

            <SummaryRows
              rows={[
                {
                  k: `If growth is ${lowGrowth.toFixed(1)}%`,
                  v: label(runs.low.paybackMonth),
                  hint: resultHintFor(SLUG, 'Monthly difficulty growth'),
                },
                {
                  k: `If growth is ${v.growth.toFixed(1)}%`,
                  v: label(runs.mid.paybackMonth),
                },
                {
                  k: `If growth is ${highGrowth.toFixed(1)}%`,
                  v: label(runs.high.paybackMonth),
                },
                {
                  k: `Cash after ${v.months} months`,
                  v: usd(runs.mid.final),
                  hint: resultHintFor(SLUG, 'Cash after 48 months'),
                },
                {
                  k: 'Block reward halves',
                  v: halving === null ? `not within ${v.months} months` : `month ${halving}`,
                  hint: resultHintFor(SLUG, 'Block reward halves'),
                },
                {
                  k: 'Fleet switched off',
                  v: runs.mid.switchedOffFrom === null ? 'never' : `from month ${runs.mid.switchedOffFrom}`,
                  hint: resultHintFor(SLUG, 'Fleet switched off'),
                },
                {
                  k: 'Power cost per day',
                  v: formatUsd(runs.mid.powerDay, 2),
                  hint: resultHintFor(SLUG, 'Power cost per day'),
                },
              ]}
            />

            <h3 className="mt-6 text-xs font-bold uppercase tracking-[0.12em] text-muted">Today, at starting difficulty</h3>
            <SummaryRows
              rows={[
                {
                  k: 'Hashprice',
                  v: `${formatUsd(today.hashpriceUsd, 2)} per PH/s per day`,
                  hint: resultHintFor(SLUG, 'Hashprice'),
                },
                {
                  k: 'Power cost per BTC mined',
                  v: usd(today.costPerBtc),
                  hint: resultHintFor(SLUG, 'Power cost per BTC mined'),
                },
                {
                  k: 'Break-even power price',
                  v: `$${today.breakEvenPower.toFixed(3)} per kWh`,
                  hint: resultHintFor(SLUG, 'Break-even power price'),
                },
              ]}
            />
            {nextStep}
          </>
        }
      />

      <div className="mt-6 overflow-x-auto rounded-panel border border-white/[0.07]">
        <table className="w-full min-w-[36rem] border-collapse text-sm">
          <caption className="border-b border-white/[0.07] bg-surface/60 px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.1em] text-muted">
            Payback under three difficulty paths · {v.th.toLocaleString('en-US')} TH/s, {usd(v.capex)} outlay, from block {v.block.toLocaleString('en-US')}
          </caption>
          <thead>
            <tr className="bg-surface/60">
              {['Monthly difficulty growth', 'Payback', 'Switched off', `Cash position at ${v.months} months`].map((h) => (
                <th key={h} scope="col" className="border-b border-white/[0.07] px-4 py-3 text-left text-xs font-bold uppercase tracking-[0.1em] text-muted">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {([
              [`${lowGrowth.toFixed(1)}%`, runs.low],
              [`${v.growth.toFixed(1)}% (central)`, runs.mid],
              [`${highGrowth.toFixed(1)}%`, runs.high],
            ] as const).map(([g, r]) => (
              <tr key={g} className="border-b border-white/[0.05] last:border-0">
                <td className="tabular px-4 py-3 text-subtle">{g}</td>
                <td className="tabular px-4 py-3 text-subtle">{label(r.paybackMonth)}</td>
                <td className="tabular px-4 py-3 text-subtle">{offLabel(r.switchedOffFrom)}</td>
                <td className={`tabular px-4 py-3 ${r.final >= 0 ? 'text-up' : 'text-down'}`}>{usd(r.final)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
