import { nextHalvingBlock, subsidyOverBlocks } from './difficulty-impact'

export const exposureDefaults = { eh: 1, epochs: 4, diffT: 127.48, low: -2.4, high: 7, fees: 0.05, price: 64000 }
export type ExposureInputs = typeof exposureDefaults
export const exposureBounds = { eh: [0.01, 30], epochs: [1, 13], diffT: [1, 1000], low: [-15, 0], high: [0, 15], fees: [0, 0.5], price: [20000, 200000] } as const

/**
 * The block the calculators start from when the live reading is late: the chain tip on
 * 3 December 2026, as mempool.space reported it. A labelled sample, like the 127.48T
 * difficulty beside it. It decides when a modelled period reaches the next halving.
 */
export const SAMPLE_START_BLOCK = 978_671

// Match the range inputs' 0.1% step, including ties toward the higher value.
export function snapDifficultyChange(value: number): number {
  const rounded = Math.round(value * 10) / 10
  return rounded === 0 ? 0 : rounded
}

export function normalizeExposureInputs(inputs: ExposureInputs): ExposureInputs {
  return { ...inputs, low: snapDifficultyChange(inputs.low), high: snapDifficultyChange(inputs.high) }
}

export const networkEHFromDifficulty = (diffT: number) => (diffT * 1e12 * 2 ** 32) / 600 / 1e18

/**
 * Fixed-duration sensitivity; time is expressed as 2016 target block intervals per epoch.
 * The subsidy follows the block height from `startBlock`, so a period that crosses a
 * halving earns the lower subsidy after it.
 */
export function calculateExposure(v: ExposureInputs, startBlock = SAMPLE_START_BLOCK) {
  const net = networkEHFromDifficulty(v.diffT)
  const blocks = 2016 * v.epochs
  const reward = subsidyOverBlocks(startBlock, blocks) + v.fees * blocks
  const prod = (changePct: number) => (v.eh / (net * (1 + changePct / 100))) * reward
  const base = prod(0)
  const atLow = prod(v.low)
  const atHigh = prod(v.high)
  return { net, base, atLow, atHigh, lossHigh: base - atHigh, gainLow: atLow - base,
    spreadBtc: atLow - atHigh, spreadUsd: (atLow - atHigh) * v.price, weeks: Math.round(v.epochs * 2) }
}

/** Whether the modelled period reaches the next halving. */
export const exposureCrossesHalving = (epochs: number, startBlock = SAMPLE_START_BLOCK) => startBlock + 2016 * epochs > nextHalvingBlock(startBlock)
