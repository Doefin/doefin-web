import { preview } from '@/lib/preview'
import { calculateExposure, exposureDefaults } from '@/lib/exposure'

export type PreviewTool = {
  /** title is the page heading; seoTitle leads with the search term, for the browser tab and results. */
  slug: string; title: string; seoTitle: string; description: string; use: string; limit: string
  assumptions: string; learning: { href: string; title: string; text: string }
}
const tools: PreviewTool[] = [
  { slug: 'difficulty-exposure', title: 'Put a number on difficulty exposure.', seoTitle: 'Bitcoin mining difficulty calculator',
    description: 'Compare the BTC your fleet could produce across two difficulty scenarios. Start with a sample, then enter your own assumptions.',
    use: 'Estimate how a difficulty change affects production over a fixed period.',
    limit: 'This is not a contract payout or an order size.',
    assumptions: 'The model keeps hashrate and average fees fixed. The block subsidy follows the block height, so it halves every 210,000 blocks. Each modelled epoch lasts approximately two weeks at the target block interval; actual epochs can differ. Each difficulty scenario applies for the whole period. Uptime and pool fees are excluded.',
    learning: { href: preview.tutorial, title: 'Follow a worked exposure example', text: 'Understand each input and check your result, step by step.' } },
  { slug: 'hosting-effective-rate', title: 'Compare the cost behind the quote.', seoTitle: 'Hosting cost calculator: effective cost per kWh',
    description: 'Work out what a hosting quote costs once fees, paid downtime and curtailment are counted. Save one quote, then enter another to compare.',
    use: 'Compare hosting offers on the same assumptions.',
    limit: 'A difficulty position does not directly cover energy costs or downtime.',
    assumptions: 'This model assumes you pay for contracted power even during downtime and curtailment. Pool fees are converted into an equivalent cost for comparison. That adjustment is not a charge on your electricity invoice. Check your actual billing terms before using the result.',
    learning: { href: preview.learn, title: 'Choose the right question first', text: 'Understand the difference between operating costs, changes in production and contract settlement.' } },
  { slug: 'fleet-payback', title: 'Test the assumptions behind payback.', seoTitle: 'Mining payback calculator for Bitcoin fleets',
    description: 'Compare when a fleet could recover its initial outlay under three difficulty-growth paths. Start with a sample, then enter your own assumptions.',
    use: 'Compare simple cash-flow scenarios for the same fleet.',
    limit: 'A payback estimate is not a guaranteed return.',
    assumptions: 'This simplified model holds BTC price, efficiency and transaction fees constant. The block subsidy follows the block height, so it halves every 210,000 blocks. Pool fee and uptime are inputs. A month in which power would cost more than the BTC mined is not mined. The model excludes repairs, tax, financing and resale value. Use the comparison to test your assumptions. It is not a complete investment model.',
    learning: { href: '/data/difficulty', title: 'Check past difficulty growth', text: 'See every adjustment since 2009 before you choose a growth assumption.' } },
]

const tutorialInputs = { ...exposureDefaults, eh: 1, epochs: 1, low: 0, high: 10 }
const example = calculateExposure(tutorialInputs)
export const exposureTutorial = {
  title: 'Estimate your fleet’s difficulty exposure.',
  description: 'Load a sample fleet, compare expected BTC production and see what the result can and cannot tell you.',
  objective: 'Estimate the change in expected BTC production from a difficulty change, at the same hashrate, over a fixed time window.',
  prerequisites: ['Your fleet hashrate in EH/s (1 EH/s = 1,000,000 TH/s).', 'A starting difficulty and two scenarios to compare.', 'An average fee assumption and a time window. No wallet is needed.'],
  inputs: tutorialInputs,
  example,
  calculatorHref: preview.exposure + '?' + new URLSearchParams(Object.entries(tutorialInputs).map(([k, v]) => [k, String(v)])).toString(),
  steps: [
    { id: 'load', title: 'Load the sample.', body: 'Open the worked example. It uses 1 EH/s, starting difficulty of 127.48T, average fees of 0.05 BTC per block and one epoch of target time (about two weeks). These are illustrative inputs, not current network data.', expected: 'Hashrate reads 1.00 EH/s and the window reads one epoch.' },
    { id: 'compare', title: 'Change one variable: difficulty.', body: 'Set the easier case to 0% and the harder case to +10%. Leave hashrate, fees and time unchanged. You can then see the effect of difficulty without changing several assumptions at once.', expected: 'The easier case matches “No change”; the harder case shows less expected BTC production.' },
    { id: 'read', title: 'Read production before the dollar value.', body: 'Compare production at starting difficulty with production after the 10% increase. The USD figure multiplies the BTC difference by the price input; it is not a second source of loss.', expected: `Production falls from ${example.base.toFixed(3)} BTC to ${example.atHigh.toFixed(3)} BTC, a difference of ${example.lossHigh.toFixed(3)} BTC.` },
    { id: 'apply', title: 'Replace the sample with your own inputs.', body: 'Enter your hashrate and assumptions. Read the model limits, then review how a difficulty contract settles. A production difference changes continuously; a binary contract has a threshold and a fixed payout.', expected: 'You can explain the production range and why it is different from a contract payout.' },
  ],
  related: {
    learning: { href: preview.settlement, title: 'Connect exposure to settlement', text: 'See how a binary outcome differs from a production shortfall.' },
    action: { href: preview.exposure, title: 'Calculate your own exposure', text: 'Replace the worked example with your fleet and assumptions.' },
  },
}

export type EvidenceRow = { sample: string; forecast: number; observed: number }
export const forecastReport = {
  title: 'How to evaluate a difficulty forecast.',
  description: 'A sample research format that puts the evidence, calculation and limits beside the conclusion.',
  publishedAt: '2026-09-17',
  classification: 'Synthetic example. Not historical performance.',
  summary: 'A point forecast is only part of the evidence. Compare a forecast recorded in advance with the observed outcome, using the same definition for both. Keep missed predictions in the record and check how far each forecast was above or below the outcome.',
  rows: [
    { sample: 'Sample 01', forecast: 2, observed: 3.2 },
    { sample: 'Sample 02', forecast: -1, observed: -0.5 },
    { sample: 'Sample 03', forecast: 4, observed: 2.8 },
    { sample: 'Sample 04', forecast: 0.5, observed: 1 },
    { sample: 'Sample 05', forecast: 3, observed: 4.6 },
  ] satisfies EvidenceRow[],
  findings: [
    { title: 'Show every observation.', body: 'The table includes all five made-up forecast/outcome pairs. Misses should be as easy to check as successes.' },
    { title: 'Keep the units explicit.', body: 'The forecast and observed columns are difficulty changes in percent. Their difference is measured in percentage points.' },
    { title: 'Keep the claim proportional to the evidence.', body: 'These invented rows demonstrate the format and arithmetic. They cannot establish forecast accuracy or support a trading decision.' },
  ],
  related: {
    learning: { href: preview.tutorial, title: 'Turn a scenario into a production estimate', text: 'Work through the effect of a difficulty change on a sample fleet.' },
    action: { href: preview.exposure, title: 'Explore difficulty scenarios', text: 'Use assumptions you choose; this sample does not supply a forecast.' },
  },
}

export const previewTools = () => tools
export const getPreviewTool = (slug: string) => tools.find(tool => tool.slug === slug)
export const getExposureTutorial = () => exposureTutorial
export const getForecastReport = () => forecastReport
