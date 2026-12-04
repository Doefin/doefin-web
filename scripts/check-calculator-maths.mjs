/**
 * Reference values for every calculator, each computed independently of the site's code:
 * block by block, from the standard relation
 *   expected BTC = hashrate ÷ (difficulty × 2^32 ÷ 600) × blocks × (subsidy + fees)
 * with the subsidy halving every 210,000 blocks. Every tool has one case that crosses
 * block 1,050,000. Pinned figures come from the 4 December 2026 calculator audit, whose
 * reference matched Braiins (hash value) and WhatToMine (daily BTC) to within 0.1%.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import ts from 'typescript'

function compile(source, require) {
  const module = { exports: {} }
  const output = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText
  new Function('require', 'module', 'exports', output)(require, module, module.exports)
  return module.exports
}
const cache = new Map()
function load(file) {
  const path = resolve(file)
  if (!cache.has(path)) cache.set(path, compile(readFileSync(path, 'utf8'), name => name === 'server-only' ? {} : load(name.startsWith('@/') ? name.slice(2) + '.ts' : resolve(dirname(path), name + '.ts'))))
  return cache.get(path)
}

let checks = 0
const check = (name, fn) => { fn(); checks++; console.log(`PASS ${name}`) }
const near = (actual, expected, tolerance, label = '') => assert.ok(Math.abs(actual - expected) <= tolerance, `${label} ${actual} != ${expected} (±${tolerance})`)

// ── Independent reference ────────────────────────────────────────────────────
const subsidy = height => 50 / 2 ** Math.floor(height / 210000)
const networkEH = diffT => diffT * 1e12 * 2 ** 32 / 600 / 1e18
/** Expected BTC over whole blocks from `start`, block by block. */
const referenceBtc = (fleetEH, diffT, start, blocks, fees) => {
  let total = 0
  for (let i = 0; i < blocks; i++) total += subsidy(start + i) + fees
  return fleetEH / networkEH(diffT) * total
}

const { bitcoinSubsidyBtc, subsidyOverBlocks, nextHalvingBlock } = load('lib/difficulty-impact.ts')
const { calculateExposure, exposureCrossesHalving, exposureDefaults } = load('lib/exposure.ts')
const { estimateProduction } = load('lib/public-miners-math.ts')
const { btcPerEpoch, btcPerDays, hedgedOutcomes } = load('lib/door-math.ts')
const { fleetEconomicsToday, fleetPaybackDefaults } = load('lib/fleet-payback.ts')
const { formatUsd, formatSigned } = load('lib/live-inputs.ts')
const { parseAverageFee } = load('lib/bitcoin-analytics-contract.ts')
const { parseMempoolPrice } = load('lib/server/btc-price.ts')

check('subsidy totals split exactly at a halving, including part blocks', () => {
  assert.equal(bitcoinSubsidyBtc(1_049_999), 3.125); assert.equal(bitcoinSubsidyBtc(1_050_000), 1.5625)
  assert.equal(nextHalvingBlock(978_671), 1_050_000); assert.equal(nextHalvingBlock(1_050_000), 1_260_000)
  assert.equal(subsidyOverBlocks(1_049_999, 2), 3.125 + 1.5625)
  assert.equal(subsidyOverBlocks(1_049_999.5, 1), 0.5 * 3.125 + 0.5 * 1.5625)
  assert.equal(subsidyOverBlocks(978_671, 2016), 2016 * 3.125)
  near(subsidyOverBlocks(1_040_000, 4377.6), 4377.6 * 3.125, 1e-6, 'pre-halving month')
  near(subsidyOverBlocks(1_048_000, 4377.6), 2000 * 3.125 + 2377.6 * 1.5625, 1e-6, 'halving month')
})

check('difficulty exposure matches the block-by-block reference, before and across the halving', () => {
  const live = { ...exposureDefaults, diffT: 145.09 }
  const today = calculateExposure(live, 978_671)
  near(today.base, referenceBtc(1, 145.09, 978_671, 4 * 2016, 0.05), 1e-9, 'base')
  near(today.base, 24.652, 0.0005, 'audit base'); near(today.spreadBtc, 2.219, 0.0005, 'audit spread')
  assert.equal(exposureCrossesHalving(4, 978_671), false)
  const crossing = { ...live, eh: 5, epochs: 13, low: -5, high: 15 }
  const result = calculateExposure(crossing, 1_030_000)
  near(result.base, referenceBtc(5, 145.09, 1_030_000, 13 * 2016, 0.05), 1e-9, 'crossing base')
  near(result.base, 353.9, 0.05, 'audit crossing base')
  assert.equal(exposureCrossesHalving(13, 1_030_000), true)
})

check('hedge planner production matches the reference, before and across the halving', () => {
  near(estimateProduction('1000', 'PH', '0.02779', 145.09, '2', 978_671).number(), referenceBtc(1, 145.09, 978_671, 2 * 2016, 0.02779), 1e-9, 'two epochs')
  near(estimateProduction('1000', 'PH', '0.02779', 145.09, '2', 978_671).number(), 12.2397, 0.00005, 'audit two epochs')
  const crossing = estimateProduction('1000', 'PH', '0.02779', 145.09, '12', 1_035_000).number()
  near(crossing, referenceBtc(1, 145.09, 1_035_000, 12 * 2016, 0.02779), 1e-9, 'crossing')
  near(crossing, 59.6092, 0.00005, 'audit crossing')
  // Half an epoch is 1,008 blocks: still exact.
  near(estimateProduction('1', 'EH', '0', 145.09, '0.5', 1_049_500).number(), referenceBtc(1, 145.09, 1_049_500, 1008, 0), 1e-9, 'half epoch across the halving')
})

check('audience widgets match the reference and show the bad case net of the position cost', () => {
  near(btcPerEpoch(5, 145.09, 978_671), referenceBtc(5, 145.09, 978_671, 2016, 0), 1e-9, 'mining companies')
  near(btcPerEpoch(5, 145.09, 978_671), 30.33, 0.005, 'audit mining companies')
  near(btcPerEpoch(20, 145.09, 978_671), 121.32, 0.005, 'audit pools')
  near(btcPerDays(2, 145.09, 30, 978_671), 26.00, 0.005, 'audit lenders')
  near(btcPerEpoch(5, 145.09, 1_049_000), referenceBtc(5, 145.09, 1_049_000, 2016, 0), 1e-9, 'across the halving')
  const now = 30.33, outcome = hedgedOutcomes(now, 5, 0.3)
  near(outcome.after, now / 1.05, 1e-12); near(outcome.position.shares, now - now / 1.05, 1e-12)
  near(outcome.aboveThreshold, now - outcome.position.cost, 1e-12, 'above')
  near(outcome.atOrBelowWorst, now / 1.05 - outcome.position.cost, 1e-12, 'worst')
  near(outcome.atOrBelowBest, now - outcome.position.cost, 1e-12, 'best')
  assert.ok(outcome.atOrBelowWorst < outcome.atOrBelowBest, 'the bad case is shown, not hidden behind today\'s level')
})

check('fleet economics today: hashprice matches Braiins, break-even and cost per BTC are consistent', () => {
  // Braiins dashboard, 3 Dec 2026: 43,992 sat per PH/s per day with last-144-block fees.
  const v = { ...fleetPaybackDefaults, diffT: 145_088_938_867_954.3 / 1e12, fees: 6.8992522 / 144, poolFee: 0, block: 978_671 }
  const today = fleetEconomicsToday(v)
  assert.equal(Math.round(today.hashpriceBtc * 1e8), 43_992)
  const kWhDay = v.th * v.jPerTh / 1000 * 24
  near(today.breakEvenPower * kWhDay, today.btcPerDay * v.price, 1e-9, 'break-even pays for power exactly')
  near(today.costPerBtc * today.btcPerDay, kWhDay * v.power, 1e-9, 'cost per BTC')
  const pooled = fleetEconomicsToday({ ...v, poolFee: 2 })
  near(pooled.btcPerDay, today.btcPerDay * 0.98, 1e-15, 'pool fee')
  near(pooled.hashpriceBtc, today.hashpriceBtc, 1e-15, 'hashprice is before the pool fee')
})

check('money and signed figures use a true minus sign and never show minus zero', () => {
  assert.equal(formatUsd(-3283.2), '−$3,283'); assert.equal(formatUsd(13262), '$13,262')
  assert.equal(formatUsd(-0.4), '$0'); assert.equal(formatUsd(16.2, 2), '$16.20')
  assert.equal(formatSigned(-1.6134, 3), '−1.613'); assert.equal(formatSigned(0.6061, 3, true), '+0.606'); assert.equal(formatSigned(-0.0001, 3), '0.000')
})

check('live price and fee readings are used only when complete and recent', () => {
  const now = Date.parse('2026-12-04T01:10:00Z')
  assert.deepEqual(parseMempoolPrice({ time: now / 1000 - 60, USD: 52891.6 }, now), { usd: 52892, at: '2026-12-04T01:09:00.000Z', source: 'mempool.space' })
  assert.equal(parseMempoolPrice({ time: now / 1000 - 3 * 3600, USD: 52892 }, now), null, 'older than two hours')
  assert.equal(parseMempoolPrice({ time: now / 1000 + 3600, USD: 52892 }, now), null, 'in the future')
  for (const USD of [0, -1, 'NaN', null, 1e9]) assert.equal(parseMempoolPrice({ time: now / 1000, USD }, now), null)
  assert.deepEqual(parseAverageFee({ avg_fee_btc: '0.0279', blocks_counted: 120, window_blocks: 120 }), { avgFeeBtc: 0.0279, blocksCounted: 120, windowBlocks: 120 })
  assert.equal(parseAverageFee({ avg_fee_btc: '0.0279', blocks_counted: 50, window_blocks: 120 }), null, 'covers under half its window')
  assert.equal(parseAverageFee({ avg_fee_btc: '-1', blocks_counted: 120, window_blocks: 120 }), null)
  assert.equal(parseAverageFee({ avg_fee_btc: 0.0279, blocks_counted: 120, window_blocks: 120 }), null, 'the API sends a decimal string')
})

console.log(`${checks} calculator maths checks passed.`)
