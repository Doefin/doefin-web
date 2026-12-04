/**
 * Text in Sanity that claims what Doefin does not do, or states a fact wrongly, found by the
 * content audit of 3 December 2026. Each patch names the field, the exact text it replaces and
 * the new text. A patch applies only while the field still holds that exact text, so an edit
 * made in Studio since is never overwritten. Used by scripts/patch-launch-claims.mjs.
 *
 * Doefin publishes no forecast of its own: the only estimate is the next-adjustment formula on
 * /methodology/next-adjustment-estimate.
 *
 * The calculator guides' corrections from the calculator audit of 4 December 2026 live in
 * calculator-guides.mjs and run through the same scripts. The funding, collateral and withdrawal
 * docs corrections of the same day live in funding-docs.mjs.
 */
import { GUIDE_PATCHES } from './calculator-guides.mjs'
import { FUNDING_PATCHES } from './funding-docs.mjs'

const CLAIM_PATCHES = [
  {
    id: 'author-doefin-research',
    why: 'Doefin publishes no forecasts; Doefin Research publishes the open datasets.',
    path: 'description',
    before: 'The research desk at Doefin. Publishes difficulty forecasts as reproducible arithmetic over public chain data, with the method versioned and every restatement logged.',
    after: 'The data desk at Doefin. Publishes open datasets on Bitcoin mining difficulty and hashrate, built from public chain data, with each method versioned and documented.',
  },
  {
    id: 'about-doefin',
    why: 'The section describes the research pages, which are switched off for launch.',
    path: 'sections[_key=="section-1"]',
    before: {
      heading: 'Research you can inspect',
      paragraphs: [
        'The research pages demonstrate a format with an explanation, assumptions and an inspectable dataset. The observed-adjustment report uses a frozen public network-data capture with inspectable provenance. Forecast examples remain synthetic; neither establishes forecasting performance or a historical prediction track record.',
        'Doefin operates a product linked to the same underlying discussed in its research. Readers should evaluate methods, inputs and conflicts of interest alongside any future performance claims.',
      ],
    },
    after: null,
  },
  {
    id: 'docs-overview',
    why: 'The reference pages no longer cover forecasting methods.',
    path: 'sections[2].paragraphs[1]',
    before: 'The app guides cover signing in, funding, orders and account actions. Reference pages explain terms, collateral, contract audits and forecasting methods. Use the optional calculators to explore your own assumptions.',
    after: 'The app guides cover signing in, funding, orders and account actions. Reference pages explain terms, collateral and the smart contracts. Use the optional calculators to explore your own assumptions.',
  },
  {
    id: 'glossary-difficulty-adjustment',
    why: 'The answer had the protocol backwards: Bitcoin Core compares 2,015 intervals with 2,016 × 10 minutes.',
    path: 'faq[_key=="faq-1"]',
    before: {
      q: 'Why do some calculations divide by 2,015 rather than 2,016?',
      a: 'Because the measured timespan covers the 2,015 intervals between 2,016 blocks, not 2,016 intervals. Dividing by 2,016 instead biases every forecast by about 0.05 percentage points. The bias is small and consistent, and enough to make a published number wrong in a way anyone can check.',
    },
    after: {
      q: 'Does the adjustment measure 2,015 or 2,016 block intervals?',
      a: 'The measured time runs from the first block of the period to the last, which is 2,015 intervals. The protocol compares it with 20,160 minutes, the time 2,016 intervals should take at 10 minutes each.',
    },
  },
  {
    id: 'glossary-halving',
    why: 'An unsourced claim about forecast models; replaced with the protocol fact.',
    path: 'faq[_key=="faq-1"]',
    before: {
      q: 'Why should a model not be fitted across a halving?',
      a: 'Because behaviour before and after a halving differs so much that models spanning the boundary tend to mislead. A model should state whether the period used to fit it is before or after a halving.',
    },
    after: {
      q: 'What happens to the subsidy at the next halving?',
      a: 'At block 1,050,000 the block subsidy falls from 3.125 BTC to 1.5625 BTC. Transaction fees are not affected.',
    },
  },
  {
    id: 'glossary-uptime',
    why: 'Operators can check realised uptime against the hashrate their pool records.',
    path: 'body[0]',
    before: 'Hosting providers advertise uptime figures that operators generally cannot verify independently. The gap between advertised and realised uptime is a recurring source of dispute.',
    after: 'Hosting providers advertise uptime figures. An operator can check realised uptime against the hashrate its pool records for each machine. The gap between the two is a recurring source of dispute.',
  },
  {
    id: 'glossary-uptime',
    why: 'Operators can check realised uptime against the hashrate their pool records.',
    path: 'faq[_key=="faq-0"]',
    before: {
      q: "Can an operator verify a hosting provider's advertised uptime?",
      a: "Generally not. Operators usually rely on the provider's own figures, and any gap between advertised and realised uptime is a real cost.",
    },
    after: {
      q: "Can an operator verify a hosting provider's advertised uptime?",
      a: "In part. The pool records the hashrate each machine delivered over time, so downtime shows there. Any gap between advertised and realised uptime is a real cost.",
    },
  },
]

export const PATCHES = [...CLAIM_PATCHES, ...GUIDE_PATCHES, ...FUNDING_PATCHES]

/** The value at a patch path: plain keys, [index] and [_key=="…"] steps. */
export function valueAt(doc, path) {
  let value = doc
  for (const [, key, index, itemKey] of path.matchAll(/([A-Za-z_]\w*)|\[(\d+)\]|\[_key=="([^"]+)"\]/g)) {
    if (value == null) return undefined
    if (key !== undefined) value = value[key]
    else if (index !== undefined) value = value[Number(index)]
    else value = Array.isArray(value) ? value.find(item => item?._key === itemKey) : undefined
  }
  return value
}

/** Compares only the fields a patch names, so Sanity's _key and _type do not matter. */
export function matches(value, expected) {
  if (typeof expected === 'string') return value === expected
  if (expected === null || typeof value !== 'object' || value === null) return false
  return Object.entries(expected).every(([key, item]) => Array.isArray(item)
    ? Array.isArray(value[key]) && item.length === value[key].length && item.every((entry, i) => value[key][i] === entry)
    : value[key] === item)
}

/**
 * Each patch's state in one document: 'pending' while the old text is there, 'done' once the new
 * text is, 'changed' when someone has edited the field since the audit, so it is left alone.
 */
export function stateOf(doc, patch) {
  const value = valueAt(doc, patch.path)
  // Insert patches: done once every entry is there, pending while none is and the anchor exists.
  if (patch.items) {
    if (!Array.isArray(value)) return 'changed'
    const present = patch.items.filter(item => value.some(row => row?._key === item._key)).length
    if (present === patch.items.length) return 'done'
    return present === 0 && value.some(row => row?._key === patch.insertAfter) ? 'pending' : 'changed'
  }
  if (patch.after === null ? value === undefined : matches(value, patch.after)) return 'done'
  if (matches(value, patch.before)) return 'pending'
  return 'changed'
}
