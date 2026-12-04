/**
 * Live readings the calculators start from, read on the server for each tool page.
 * Each part is optional: a missing one leaves that input at its labelled sample.
 */
export type LiveInputs = {
  /** Current network difficulty, in trillions, and the block it was read at. */
  difficulty?: { diffT: number; block: number }
  /** BTC/USD from mempool.space, with the time of the reading. */
  price?: { usd: number; at: string; source: string }
  /** Mean transaction fees per block over the data API's trailing window. */
  fee?: { btc: number; blocks: number }
}

/** "01:10 UTC on 4 December 2026", from an ISO timestamp. */
export function utcTimeLabel(iso: string): string {
  const date = new Date(iso)
  const time = date.toISOString().slice(11, 16)
  const day = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
  return `${time} UTC on ${day}`
}

/** Money with a true minus sign: −$3,283, never $-3,283. Rounds before the sign test, so no −$0. */
export function formatUsd(value: number, decimals = 0): string {
  const rounded = Number(value.toFixed(decimals))
  const text = Math.abs(rounded).toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
  return `${rounded < 0 ? '−' : ''}$${text}`
}

/** A signed figure with a true minus sign: −1.613, +0.606. */
export function formatSigned(value: number, decimals: number, plus = false): string {
  const rounded = Number(value.toFixed(decimals))
  const text = Math.abs(rounded).toFixed(decimals)
  return rounded < 0 ? `−${text}` : `${plus && rounded > 0 ? '+' : ''}${text}`
}

/** Notes under the live inputs. Each reads the value in the field, so a changed field never claims to be live. */
export function difficultyNoteFor(value: number, live: LiveInputs | undefined, sampleT: number) {
  if (!live?.difficulty) return `The ${sampleT}T sample is a past level, not live difficulty. The live reading is delayed.`
  const reading = `${live.difficulty.diffT}T at block ${live.difficulty.block.toLocaleString('en-US')}`
  return value === live.difficulty.diffT ? `Starts at current network difficulty, ${reading}. Change it to model another level.` : `Your chosen level. Current network difficulty is ${reading}.`
}
export function priceNoteFor(value: number, live?: LiveInputs) {
  if (!live?.price) return 'A sample price: the live price is unavailable.'
  const reading = `${formatUsd(live.price.usd)} from ${live.price.source} at ${utcTimeLabel(live.price.at)}`
  return value === live.price.usd ? `Starts at the live price, ${reading}.` : `Your chosen price. The live price is ${reading}.`
}
export function feeNoteFor(value: number, live?: LiveInputs) {
  if (!live?.fee) return 'A sample figure: the live average is unavailable.'
  const reading = `${live.fee.btc} BTC, the mean over the last ${live.fee.blocks} blocks`
  return value === live.fee.btc ? `Starts at the live average, ${reading}.` : `Your chosen figure. The live average is ${reading}.`
}
