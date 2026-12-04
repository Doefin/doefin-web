import { bitcoinSubsidyBtc, subsidyOverBlocks } from './difficulty-impact'
import { networkEHFromDifficulty } from './exposure'

/**
 * Arithmetic behind the audience pages' small interactive pieces. Block subsidy only, taken
 * from the block height so a period that crosses a halving earns less after it; no
 * transaction fees, full uptime, ten-minute blocks: the same basis as the difficulty
 * exposure calculator, so the two never disagree. Every function is pure.
 */
export const BLOCKS_PER_EPOCH = 2016
export const BLOCKS_PER_DAY = 144

/** The block subsidy at the given height, in BTC. */
export const subsidyAt = (block: number) => bitcoinSubsidyBtc(block)

/** Expected BTC a fleet produces over the next difficulty epoch (2,016 blocks) from `block`. */
export const btcPerEpoch = (fleetEH: number, diffT: number, block: number) => (fleetEH / networkEHFromDifficulty(diffT)) * subsidyOverBlocks(block, BLOCKS_PER_EPOCH)

/** Expected BTC a fleet produces over a number of days from `block`. */
export const btcPerDays = (fleetEH: number, diffT: number, days: number, block: number) => (fleetEH / networkEHFromDifficulty(diffT)) * subsidyOverBlocks(block, BLOCKS_PER_DAY * days)

/** Expected production after a difficulty change, at the same hashrate: 1 ÷ (1 + change). */
export const afterChange = (production: number, changePct: number) => production / (1 + changePct / 100)

/** A binary share: cost, payout and gross result either way, for an amount spent at a price. */
export function share(price: number, amount: number) {
  const shares = amount / price
  return { shares, payoutIfRight: shares, grossIfRight: shares - amount, returnIfRight: (1 - price) / price, lossIfWrong: amount }
}

/** The position that would pay a given shortfall back if difficulty ends above the threshold. */
export function offset(shortfallBtc: number, price: number) {
  return { shares: shortfallBtc, cost: shortfallBtc * price }
}

/**
 * A fleet's outcome with a position sized to a difficulty rise, net of the position's cost.
 * The threshold is current difficulty raised by `risePct`. Yes pays only above it.
 * - Above the threshold: production after the rise, plus the payout, less the cost.
 *   A rise beyond the threshold lowers production further; the payout stays the same.
 * - At or below it: the shares pay nothing. Production lies between the level at the
 *   threshold (the worst case) and today's level (no rise), less the cost.
 */
export function hedgedOutcomes(now: number, risePct: number, sharePrice: number) {
  const after = afterChange(now, risePct)
  const position = offset(now - after, sharePrice)
  return {
    after,
    shortfall: now - after,
    position,
    aboveThreshold: after + position.shares - position.cost,
    atOrBelowWorst: after - position.cost,
    atOrBelowBest: now - position.cost,
  }
}
