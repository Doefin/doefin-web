import { networkEHFromDifficulty } from './exposure'

/**
 * Arithmetic behind the audience pages' small interactive pieces. Block subsidy only
 * (3.125 BTC), no transaction fees, full uptime, ten-minute blocks: the same basis as the
 * difficulty exposure calculator, so the two never disagree. Every function is pure.
 */
export const SUBSIDY_BTC = 3.125
export const BLOCKS_PER_EPOCH = 2016
export const BLOCKS_PER_DAY = 144

/** Expected BTC a fleet produces per difficulty epoch (2,016 blocks) at a given difficulty. */
export const btcPerEpoch = (fleetEH: number, diffT: number) => (fleetEH / networkEHFromDifficulty(diffT)) * BLOCKS_PER_EPOCH * SUBSIDY_BTC

/** Expected BTC a fleet produces over a number of days at a given difficulty. */
export const btcPerDays = (fleetEH: number, diffT: number, days: number) => (fleetEH / networkEHFromDifficulty(diffT)) * BLOCKS_PER_DAY * days * SUBSIDY_BTC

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
