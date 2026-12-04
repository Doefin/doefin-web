/**
 * Guide text in Sanity that describes the calculators as they were before the calculator audit
 * of 4 December 2026: a fixed 3.125 BTC subsidy, no fees or pool fee in fleet payback, sample
 * difficulty and price, and payback figures that ignored the April 2028 halving.
 *
 * Text patches name the exact text they replace, as in launch-claims.mjs. Insert patches add
 * list entries after a named entry, once, and only while none of them is there yet.
 * The walkthrough figures come from the calculators themselves (scripts/check-calculator-maths.mjs
 * and check-p0-corrections.mjs hold the models to an independent reference).
 */
const PAYBACK = 'tool-guide-fleet-payback'
const EXPOSURE = 'tool-guide-difficulty-exposure'
const why = {
  halving: 'The subsidy now follows the block height, so it halves at block 1,050,000.',
  live: 'The calculator now starts from live readings, with labelled samples when one is missing.',
  inputs: 'Fleet payback has new inputs: uptime, pool fee and transaction fees.',
  example: 'The worked figures changed with the halving, fees and the switch-off rule. Money outcomes: review before publishing.',
}

export const GUIDE_PATCHES = [
  // ── Fleet payback ─────────────────────────────────────────────────────────
  {
    id: PAYBACK, why: why.inputs, path: 'howToUse[1]',
    before: 'Enter All-in power cost per kWh and What you paid up front. Check which costs they cover; the model adds no omitted costs elsewhere.',
    after: 'Enter All-in power cost per kWh, Pool fee and What you paid up front, and set Uptime to the share of hours the fleet runs. Check which costs they cover; the model adds no omitted costs elsewhere.',
  },
  {
    id: PAYBACK, why: why.live, path: 'howToUse[2]',
    before: 'Choose a constant Bitcoin price and enter a monthly Difficulty growth guess. The default 1.5% is an illustrative input, not a site forecast.',
    after: 'Bitcoin price and Transaction fees start from live readings. Change them to test your own. Enter a monthly Difficulty growth guess. The default 1.5% is an illustrative input, not a site forecast.',
  },
  {
    id: PAYBACK, why: why.live, path: 'howToUse[3]',
    before: 'Check Starting difficulty and Model horizon. The URL also accepts diffT and months within the input limits. Defaults are 127.48T and 48 months.',
    after: 'Check Starting difficulty and Model horizon. Difficulty starts at the live reading, and the model counts blocks from the block it was read at, which sets when the next halving falls. The horizon defaults to 48 months.',
  },
  {
    id: PAYBACK, why: why.halving, path: 'limits[0]',
    before: 'The subsidy is fixed at 3.125 BTC throughout the horizon, including across a future halving. The model cannot represent an actual horizon crossing a subsidy change.',
    after: 'The subsidy follows the block height, counted at 144 blocks a day from the starting block, and halves every 210,000 blocks. Real blocks come faster or slower, so the halving month is approximate.',
  },
  {
    id: PAYBACK, why: why.inputs, path: 'limits[1]',
    before: 'Transaction fees, pool fees, downtime, repairs, tax, financing, resale value and non-mining income are not separate inputs. Costs folded into the power rate are approximations.',
    after: 'Repairs, tax, financing, resale value and non-mining income are not inputs. Transaction fees and the pool fee stay constant. Costs folded into the power rate are approximations.',
  },
  {
    id: PAYBACK, why: 'The model now stops mining in a month where power would cost more than the BTC mined.', path: 'limits[3]',
    before: 'Each month has 30.4 modelled days. Starting difficulty grows once before month-one revenue is calculated.',
    after: 'Each month has 30.4 modelled days. Starting difficulty grows once before month-one revenue is calculated. In a month where power would cost more than the BTC mined, the model stops mining and adds nothing.',
  },
  {
    id: PAYBACK, why: why.inputs, path: 'readingResults[_key=="result-0"]',
    before: { means: 'The first month when mining revenue, after power costs, has recovered the initial outlay in the central scenario.' },
    after: { means: 'The first month when mining revenue, after power costs and the pool fee, has recovered the initial outlay in the central scenario.' },
  },
  {
    id: PAYBACK, why: why.inputs, path: 'readingResults[_key=="result-3"]',
    before: { means: 'Hashrate × efficiency ÷ 1,000 × 24 hours × the power-rate input. For the sample this is $16.20/day.' },
    after: { means: 'Hashrate × efficiency ÷ 1,000 × 24 hours × the power-rate input × uptime. For the sample at full uptime this is $16.20/day.' },
  },
  {
    id: PAYBACK, why: 'Fleet payback has new results: the halving month, the switch-off month and today’s economics.', path: 'readingResults', insertAfter: 'result-3',
    items: [
      { _key: 'result-4', _type: 'readingResultsEntry', figure: 'Block reward halves and Fleet switched off', means: 'The month in which the subsidy halves, and the first month in which power would cost more than the BTC mined in the central scenario.', soWhat: 'After a halving the same fleet mines half the subsidy. A fleet that is switched off adds nothing, so its balance stops falling.' },
      { _key: 'result-5', _type: 'readingResultsEntry', figure: 'Hashprice, power cost per BTC and break-even power price', means: 'Figures for today, at starting difficulty. Hashprice is revenue per PH/s per day before the pool fee. The other two are the power cost of each BTC mined and the power rate at which revenue just pays for power.', soWhat: 'Compare the break-even rate with your own power cost. Both move with difficulty, fees, the BTC price and the next halving.' },
    ],
  },
  {
    id: PAYBACK, why: why.live, path: 'inputs[_key=="input-4"]',
    before: { typical: 'The input accepts $20,000–$200,000 per BTC. The illustrative default is $90,000 per BTC.', whereToFind: 'Choose and record a scenario price. It does not predict a future price path.' },
    after: { typical: 'The input accepts $20,000–$200,000 per BTC. It starts at the live price from mempool.space, or at a $90,000 sample when that is unavailable.', whereToFind: 'Keep the live price or enter your own scenario price. Neither predicts a future price path.' },
  },
  {
    id: PAYBACK, why: why.live, path: 'inputs[_key=="input-6"]',
    before: { typical: 'The input accepts 1T–1,000T. The illustrative default is 127.48T, not current network difficulty.', whereToFind: 'Check a block-data source you trust and enter its value in Starting difficulty.' },
    after: { typical: 'The input accepts 1T–1,000T. It starts at current network difficulty, or at a 127.48T sample when the live reading is late.', whereToFind: 'The live reading is shown under the input. Check it against a block-data source you trust if you need to.' },
  },
  {
    id: PAYBACK, why: why.inputs, path: 'inputs', insertAfter: 'input-1',
    items: [{ _key: 'input-8', _type: 'inputsEntry', label: 'Uptime', means: 'The share of hours the fleet runs. It scales both mined BTC and power used.', typical: 'The input accepts 50–100%. The default is 100%.', whereToFind: 'Use pool records of hours online. If your hashrate is already an average that includes downtime, keep uptime at 100%.' }],
  },
  {
    id: PAYBACK, why: why.inputs, path: 'inputs', insertAfter: 'input-2',
    items: [{ _key: 'input-9', _type: 'inputsEntry', label: 'Pool fee', means: 'The share of mining revenue the pool keeps.', typical: 'The input accepts 0–10%. The default is 2%.', whereToFind: 'Use your pool agreement or the pool’s published fee schedule.' }],
  },
  {
    id: PAYBACK, why: why.inputs, path: 'inputs', insertAfter: 'input-4',
    items: [{ _key: 'input-10', _type: 'inputsEntry', label: 'Transaction fees', means: 'Average transaction fees per block, added to the block subsidy. The model holds them constant.', typical: 'The input accepts 0–0.5 BTC per block. It starts at the live average over about the last 120 blocks.', whereToFind: 'Use pool records or block data. Fees vary from day to day, so test a lower and a higher figure.' }],
  },
  {
    id: PAYBACK, why: why.example, path: 'walkthrough',
    before: {
      setup: 'Use 1,000 TH/s, 15 J/TH, $0.045/kWh, $20,000 outlay, $90,000/BTC, 127.48T, 1.5% central growth and 48 months. Inputs are illustrative.',
      steps: [
        'The fleet draws 15 kW, consumes 360 kWh per modelled day and costs $16.20/day in power.',
        'At 0% monthly difficulty growth, the first non-negative cumulative cash month is 24. The final 48-month balance is approximately +$21,123.',
        'At 1.5% monthly growth, the first non-negative cumulative cash month is 38. The final balance is approximately +$2,291.',
        'At 4.5% monthly growth, there is no payback within 48 months. The final balance is approximately −$17,282.',
      ],
    },
    after: {
      setup: 'Use 1,000 TH/s, 15 J/TH, $0.045/kWh, a $20,000 outlay and $90,000/BTC. Start at 127.48T from block 978,671, with 0.028 BTC fees per block, no pool fee and full uptime. Use 1.5% central growth and 48 months. Inputs are illustrative.',
      steps: [
        'The fleet draws 15 kW, consumes 360 kWh per modelled day and costs $16.20/day in power.',
        'The block reward halves to 1.5625 BTC at block 1,050,000, in month 17.',
        'At 0% monthly difficulty growth, the first non-negative cumulative cash month is 47. The final 48-month balance is approximately +$314.',
        'At 1.5% monthly growth, there is no payback within 48 months. Power costs more than the BTC mined from month 23. The final balance is approximately −$8,361.',
        'At 4.5% monthly growth, there is no payback within 48 months. Power costs more than the BTC mined from month 17. The final balance is approximately −$12,587.',
      ],
    },
  },

  // ── Difficulty exposure ───────────────────────────────────────────────────
  {
    id: EXPOSURE, why: why.live, path: 'howToUse[2]',
    before: 'Check a trusted source and enter its value in Starting difficulty. Older calculator views also accept ?diffT= in the address. The default 127.48T is illustrative.',
    after: 'Starting difficulty starts at current network difficulty, read at the block shown under the input. Change it to model another level. When the live reading is late, it starts at a 127.48T sample.',
  },
  {
    id: EXPOSURE, why: why.halving, path: 'howToUse[4]',
    before: 'Enter Expected fees as average transaction fees per block. The model adds the fixed 3.125 BTC subsidy and holds both constant. It excludes pool fees and cannot model a subsidy change.',
    after: 'Expected fees starts at the live average fee per block. The model adds the block subsidy, which follows the block height and halves every 210,000 blocks. It holds fees constant and excludes pool fees.',
  },
  {
    id: EXPOSURE, why: why.live, path: 'howToUse[6]',
    before: 'Bitcoin price converts the scenario spread to a USD illustration; it changes no BTC result. Copy the URL to save your inputs. Anyone with the link can read them.',
    after: 'Bitcoin price starts at the live price from mempool.space. It converts the scenario spread to a USD illustration and changes no BTC result. Copy the URL to save your inputs. Anyone with the link can read them.',
  },
  {
    id: EXPOSURE, why: why.live, path: 'limits[1]',
    before: 'The defaults are illustrative. The calculator does not supply live network difficulty or a forecast.',
    after: 'Difficulty, fees and the BTC price start from live readings. The other defaults are illustrative, and the calculator makes no forecast.',
  },
  {
    id: EXPOSURE, why: why.halving, path: 'limits[2]',
    before: 'The model fixes the subsidy at 3.125 BTC and assumes constant hashrate, average fees and target block timing. It does not model subsidy changes or a changing difficulty path.',
    after: 'The subsidy follows the block height, so a period that crosses a halving pays half the subsidy after it. The model assumes constant hashrate, average fees and target block timing. It does not model a changing difficulty path.',
  },
  {
    id: EXPOSURE, why: why.live, path: 'inputs[_key=="input-2"]',
    before: { means: 'Average transaction fees in BTC per block, added to the fixed 3.125 BTC subsidy.', typical: 'The input accepts 0–0.5 BTC per block. The illustrative default is 0.05 BTC per block.', whereToFind: 'Pool records or block data can inform an assumption. No future fee level is supplied by this page.' },
    after: { means: 'Average transaction fees in BTC per block, added to the block subsidy.', typical: 'The input accepts 0–0.5 BTC per block. It starts at the live average, or at a 0.05 BTC sample when that is unavailable.', whereToFind: 'Keep the live average or use pool records or block data. This page supplies no future fee level.' },
  },
  {
    id: EXPOSURE, why: why.live, path: 'inputs[_key=="input-3"]',
    before: { typical: 'The input accepts $20,000–$200,000 per BTC. The illustrative default is $64,000 per BTC. Slider steps are $1,000.', whereToFind: 'Choose and record your own scenario price. This page does not supply a live price or predict a price path.' },
    after: { typical: 'The input accepts $20,000–$200,000 per BTC. It starts at the live price from mempool.space, or at a $64,000 sample when that is unavailable.', whereToFind: 'Keep the live price or enter your own scenario price. This page does not predict a price path.' },
  },
  {
    id: EXPOSURE, why: why.live, path: 'inputs[_key=="input-6"]',
    before: { typical: 'The input accepts 1T–1,000T. The illustrative default is 127.48T, not current network difficulty.', whereToFind: 'Check current difficulty with an independently selected block data source.' },
    after: { typical: 'The input accepts 1T–1,000T. It starts at current network difficulty, or at a 127.48T sample when the live reading is late.', whereToFind: 'The live reading is shown under the input. Check it against an independent block data source if you need to.' },
  },
  {
    id: EXPOSURE, why: 'The walkthrough used 0.80 EH/s while Reading results and the default use 1 EH/s. USD values of production: review before publishing.', path: 'walkthrough',
    before: {
      title: 'An illustrative 0.80 EH/s fleet over four modelled epochs',
      setup: 'Use 0.80 EH/s, four epochs, 127.48T, 0.05 BTC fees per block, −2.4% and +7.0% scenarios, and a $64,000 conversion price. These are educational inputs, not an operational forecast.',
      steps: [
        'At unchanged difficulty, modelled production is 22.446 BTC.',
        'At 2.4% lower difficulty, it is 22.998 BTC. At 7.0% higher difficulty, it is 20.977 BTC.',
        'The spread is 2.020 BTC, approximately $129,303 at the assumed price. It is the difference between the two scenarios, not a loss.',
        'The harder scenario produces 1.468 BTC less than the unchanged baseline, approximately $94,000 at the assumed price. No power, hosting, financing, tax or trading cost is included.',
      ],
    },
    after: {
      title: 'An illustrative 1 EH/s fleet over four modelled epochs',
      setup: 'Use 1 EH/s, four epochs, 127.48T, 0.05 BTC fees per block, −2.4% and +7.0% scenarios, and a $64,000 conversion price. These are educational inputs, not an operational forecast.',
      steps: [
        'At unchanged difficulty, modelled production is 28.057 BTC.',
        'At 2.4% lower difficulty, it is 28.747 BTC. At 7.0% higher difficulty, it is 26.222 BTC.',
        'The spread is 2.525 BTC, approximately $161,628 at the assumed price. It is the difference between the two scenarios, not a loss.',
        'The harder scenario produces 1.836 BTC less than the unchanged baseline, approximately $117,473 at the assumed price. No power, hosting, financing, tax or trading cost is included.',
      ],
    },
  },
]
