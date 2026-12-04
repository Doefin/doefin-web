import { bitcoinSubsidyBtc, nextHalvingBlock, subsidyOverBlocks } from './difficulty-impact'
import { networkEHFromDifficulty, SAMPLE_START_BLOCK } from './exposure'

/**
 * Samples used when a live reading is missing: difficulty, block, fees and price each
 * start from the live value on the tool page and fall back to these, labelled.
 */
export const fleetPaybackDefaults = {
  th: 1000,        // fleet terahash, roughly five modern machines
  jPerTh: 15,      // efficiency
  power: 0.045,    // $/kWh all-in
  capex: 20000,    // $, calibrated to the fleet size above
  price: 90000,    // BTC/USD sample; the tool page starts from the live price
  diffT: 127.48,
  growth: 1.5,     // % per month, central
  months: 48,
  fees: 0.03,      // BTC per block sample; the tool page starts from the live average
  poolFee: 2,      // % of revenue
  uptime: 100,     // % of hours the fleet runs
  block: SAMPLE_START_BLOCK,
}
export type FleetPaybackInputs = typeof fleetPaybackDefaults
export const fleetPaybackAssumptions = {
  blocksPerDay: 144,
  daysPerMonth: 30.4,
}

const kWhPerDay = (v: FleetPaybackInputs) => (v.th * v.jPerTh) / 1000 * 24

/**
 * Cumulative cash after the money paid up front, month by month.
 * - The subsidy follows the block height from `v.block`, at 144 blocks a day, so a month
 *   that crosses a halving is split at the halving block.
 * - Revenue is subsidy plus transaction fees, less the pool fee, for the hours the fleet runs.
 * - Power is paid only for the hours the fleet runs.
 * - A month in which power would cost more than the BTC mined is not mined: the fleet is
 *   switched off and that month adds nothing.
 */
export function simulateFleetPayback(v: FleetPaybackInputs, monthlyGrowthPct: number) {
  const { blocksPerDay, daysPerMonth } = fleetPaybackAssumptions
  const net0 = networkEHFromDifficulty(v.diffT) * 1e6 // EH/s -> TH/s
  const uptime = v.uptime / 100
  const powerDay = kWhPerDay(v) * v.power * uptime
  const blocksPerMonth = blocksPerDay * daysPerMonth
  let cum = -v.capex
  let paybackMonth: number | null = null
  let switchedOffFrom: number | null = null
  let monthsOff = 0
  const series: { m: number; cum: number }[] = []

  for (let m = 1; m <= v.months; m++) {
    const net = net0 * Math.pow(1 + monthlyGrowthPct / 100, m)
    const start = v.block + (m - 1) * blocksPerMonth
    const reward = subsidyOverBlocks(start, blocksPerMonth) + v.fees * blocksPerMonth
    const revenue = (v.th / net) * reward * (1 - v.poolFee / 100) * uptime * v.price
    const power = powerDay * daysPerMonth
    if (revenue < power) {
      monthsOff++
      switchedOffFrom ??= m
    } else {
      cum += revenue - power
    }
    series.push({ m, cum })
    if (paybackMonth === null && cum >= 0) paybackMonth = m
  }
  return { paybackMonth, series, final: cum, powerDay, switchedOffFrom, monthsOff }
}

/** The modelled month in which the next halving falls, or null if it is beyond the horizon. */
export function halvingMonth(v: FleetPaybackInputs): number | null {
  const { blocksPerDay, daysPerMonth } = fleetPaybackAssumptions
  const month = Math.floor((nextHalvingBlock(v.block) - v.block) / (blocksPerDay * daysPerMonth)) + 1
  return month <= v.months ? month : null
}

/**
 * Today's economics at the starting difficulty, before any growth: the figures miners
 * compare first.
 * - Hashprice: expected revenue per PH/s per day, subsidy plus fees, before the pool fee.
 * - Cost per BTC: power cost for each BTC the fleet mines, after the pool fee.
 * - Break-even power price: the power rate at which revenue just pays for power.
 */
export function fleetEconomicsToday(v: FleetPaybackInputs) {
  const { blocksPerDay } = fleetPaybackAssumptions
  const netTH = networkEHFromDifficulty(v.diffT) * 1e6
  const rewardPerBlock = bitcoinSubsidyBtc(Math.floor(v.block)) + v.fees
  const hashpriceBtc = (1000 / netTH) * blocksPerDay * rewardPerBlock
  const btcPerDay = (v.th / netTH) * blocksPerDay * rewardPerBlock * (1 - v.poolFee / 100)
  const revenueDay = btcPerDay * v.price
  return {
    hashpriceBtc,
    hashpriceUsd: hashpriceBtc * v.price,
    btcPerDay,
    costPerBtc: (kWhPerDay(v) * v.power) / btcPerDay,
    breakEvenPower: revenueDay / kWhPerDay(v),
  }
}
