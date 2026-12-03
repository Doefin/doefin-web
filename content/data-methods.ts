/**
 * Methodology: how each published number is computed.
 *
 * One page per dataset at /methodology/<slug>. The code that runs each dataset method is in the
 * public repository github.com/Doefin/bitcoin-mining-data; each page links to it and carries
 * the method's version and change log. Change a method there first, then here.
 * The next-adjustment estimate is the exception: a live figure from the Doefin data API, whose
 * code is not public, so its page states the calculation in full. It must match
 * doefin-backend api-service/app/services/difficulty_analytic.py.
 * Dates follow lib/content-dates.ts: publishedAt is set on cutover day, by hand, as for
 * the worked examples.
 */
import type { ContentDates } from '@/lib/content-dates'

export type DataMethodSection = { id: string; heading: string; paragraphs: string[]; list?: string[] }

export type DataMethod = ContentDates & {
  slug: 'difficulty-adjustments' | 'hashrate-estimates' | 'next-adjustment-estimate'
  title: string
  summary: string
  /** The dataset page this method produces, or for a live figure the page that shows it. */
  dataset: { href: string; title: string }
  /** A live figure from the Doefin data API rather than a dataset. */
  live?: true
  /** Scripts in the data repository, relative to its root. None for a live figure. */
  code: string[]
  version: string
  changes: { date: string; note: string }[]
  sections: DataMethodSection[]
}

export const dataMethods: DataMethod[] = [
  {
    slug: 'difficulty-adjustments',
    title: 'How the difficulty dataset is built',
    summary: 'How each row of the Bitcoin difficulty adjustments dataset is computed from block headers, how every header is checked, and the limits of the result.',
    dataset: { href: '/data/difficulty', title: 'Bitcoin difficulty history' },
    code: ['scripts/sync_headers.py', 'scripts/chain.py', 'scripts/build_datasets.py', 'scripts/validate.py'],
    version: '1.0.0',
    changes: [{ date: '2026-12-02', note: 'First version.' }],
    sections: [
      {
        id: 'row',
        heading: 'What one row is',
        paragraphs: [
          'Each row is one difficulty period of 2,016 blocks. Period n starts at block height 2,016 × n, so period 485 starts at block 977,760.',
          'Every block in a period must meet the same target. The target, and so the difficulty, can change only at the first block of a period. The last row is the period in progress, marked complete = false.',
        ],
      },
      {
        id: 'source',
        heading: 'Where the data come from',
        paragraphs: [
          'A script connects to ordinary Bitcoin nodes over the peer-to-peer protocol and downloads every block header, about 80 bytes each. A second node confirms the latest block.',
          'No API, no exchange and no Doefin system is involved. The whole chain of headers is under 80 MB, so anyone can repeat the download in a few minutes.',
        ],
      },
      {
        id: 'checks',
        heading: 'How every header is checked',
        paragraphs: ['Before any row is computed, every header from the genesis block onwards must pass the consensus rules that apply to headers:'],
        list: [
          'It names the hash of the header before it.',
          'Its hash meets the target it declares: its proof of work.',
          'The target it declares, in nBits, is the one the difficulty rule requires at its height. Bitcoin Core computes this in CalculateNextWorkRequired, and the script follows it exactly.',
          'Its timestamp is later than the median of the 11 timestamps before it.',
          'The first header is the genesis block.',
        ],
      },
      {
        id: 'reorganisations',
        heading: 'Reorganisations',
        paragraphs: [
          'The script follows the chain with the most work. If the network replaces recent blocks, the next daily run replaces them too, up to 144 blocks deep. A deeper reorganisation stops the run for a person to check.',
        ],
      },
      {
        id: 'columns',
        heading: 'How each column is computed',
        paragraphs: ['Every column comes from the headers alone:'],
        list: [
          'difficulty: the difficulty-1 target, 0xFFFF × 2²⁰⁸, divided by the period\'s target. It is kept at full precision.',
          'change_pct: the period\'s difficulty divided by the previous period\'s, minus 1, as a percentage to 4 decimal places.',
          'duration_seconds: from the timestamp of the last block of the previous period to that of the last block of this one, which spans 2,016 block intervals. Period 0 is measured from the genesis block.',
          'mean_block_interval_seconds: duration_seconds divided by the number of intervals it spans.',
          'hashrate_hs: the work of the period\'s blocks divided by the time they span, by the method of Bitcoin Core\'s getnetworkhashps. It is explained in the hashrate method.',
        ],
      },
      {
        id: 'limits',
        heading: 'Limits',
        paragraphs: [
          'Miners set block timestamps. They can be out of order by an hour or more, so the length of a single period is approximate. The difficulty and the heights are exact.',
          'The row of the period in progress changes every day until the period ends. Cite a release if you need a row that will not change.',
        ],
      },
      {
        id: 'verification',
        heading: 'How the files are verified',
        paragraphs: [
          'Every build is checked against the field schema and the chain rules before it is published. Periods must be contiguous, each must start at a multiple of 2,016, and every change must recompute from the difficulties.',
          'The first release, built at block 978,487, was also compared with two sources it does not depend on. All 477 periods in a snapshot built from block dumps in August 2026 match. Twenty block hashes at random heights match a public block explorer.',
        ],
      },
    ],
  },
  {
    slug: 'hashrate-estimates',
    title: 'How the hashrate estimates are made',
    summary: 'How Bitcoin network hashrate is estimated from block headers, over windows of 144 and 2,016 blocks, why estimates from different sources differ, and their limits.',
    dataset: { href: '/data/hashrate', title: 'Bitcoin hashrate history' },
    code: ['scripts/chain.py', 'scripts/build_datasets.py'],
    version: '1.0.0',
    changes: [{ date: '2026-12-02', note: 'First version.' }],
    sections: [
      {
        id: 'what',
        heading: 'What is estimated',
        paragraphs: [
          'Nobody counts the machines that mine Bitcoin. What the chain records is how hard each block was to find. Network hashrate is the rate of hashing that this work implies, over a window of recent blocks.',
        ],
      },
      {
        id: 'calculation',
        heading: 'The calculation',
        paragraphs: ['The method is the one Bitcoin Core uses in getnetworkhashps:'],
        list: [
          'The expected number of hashes to find a block is 2²⁵⁶ divided by the block\'s target plus 1. This is the block\'s work.',
          'Add up the work of the blocks in the window.',
          'Divide by the time between the earliest and the latest timestamps among those blocks and the one before them.',
          'The result is in hashes per second.',
        ],
      },
      {
        id: 'windows',
        heading: 'Two windows',
        paragraphs: [
          'The daily file gives two estimates. One uses the last 144 blocks, about a day. The other uses the last 2,016 blocks, about two weeks, the length of a difficulty period.',
          'Each day\'s row is read at the highest block whose timestamp falls on that UTC day. The difficulty adjustments file gives one estimate per period, over that period\'s own blocks.',
        ],
      },
      {
        id: 'noise',
        heading: 'Why estimates differ',
        paragraphs: [
          'Blocks arrive at random. Over a window of N blocks, chance alone gives an estimate a typical error of about 1 divided by the square root of N. That is about 8% over 144 blocks and about 2.2% over 2,016 blocks.',
          'Sources also choose different windows and read them at different times. Compare two figures only when they use the same window and the same block.',
        ],
      },
      {
        id: 'limits',
        heading: 'Limits',
        paragraphs: [
          'The estimates are empty before block 144 and block 2,016, when the windows are not yet full. They are rounded to 7 significant figures.',
          'Miners set block timestamps, which can be out of order by an hour or more. This moves short-window estimates more than long ones.',
          'An estimate says nothing about who is mining, where or with which machines.',
        ],
      },
    ],
  },
  {
    slug: 'next-adjustment-estimate',
    title: 'How the next-adjustment estimate is computed',
    summary: 'The next Bitcoin difficulty adjustment, projected from the average time between blocks so far in the period: the formula, a worked example and its limits.',
    dataset: { href: '/data/difficulty#next-adjustment', title: 'the next-adjustment estimate' },
    live: true,
    code: [],
    version: '1.0.0',
    changes: [{ date: '2026-12-04', note: 'First published description of the calculation.' }],
    sections: [
      {
        id: 'what',
        heading: 'What it is',
        paragraphs: [
          'Bitcoin adjusts mining difficulty every 2,016 blocks, so that blocks arrive about every 10 minutes on average. The estimate projects the next adjustment from how fast blocks have arrived so far in the current period.',
          'It is arithmetic on the blocks already mined, not a model. It assumes the pace so far holds until the end of the period.',
        ],
      },
      {
        id: 'calculation',
        heading: 'The calculation',
        paragraphs: ['Each figure is read at the latest block the data service has recorded:'],
        list: [
          'The period starts at the last block height divisible by 2,016. Blocks so far is the latest height minus that first height.',
          'Average block time is the latest block\'s timestamp minus the first block\'s timestamp, divided by blocks so far. It is cut to whole seconds.',
          'Estimated next difficulty is current difficulty × 600 ÷ average block time.',
          'Estimated change is estimated next difficulty ÷ current difficulty − 1, shown as a percentage.',
          'Blocks left is 2,016 minus blocks so far. The estimated adjustment time is the latest block\'s timestamp plus blocks left × average block time.',
          'At the first block of a period there is no pace yet. The average is taken as 600 seconds, so the estimated change is 0%.',
        ],
      },
      {
        id: 'example',
        heading: 'A worked example',
        paragraphs: [
          'Suppose 1,000 blocks of the period have been mined, the latest 590,000 seconds after the first, and current difficulty is 150.00T. These figures are illustrative.',
        ],
        list: [
          'Average block time is 590,000 ÷ 1,000 = 590 seconds.',
          'Estimated next difficulty is 150.00T × 600 ÷ 590 = 152.54T, a change of +1.69%.',
          'Blocks left is 2,016 − 1,000 = 1,016. The adjustment is estimated 1,016 × 590 = 599,440 seconds after the latest block, about 6.9 days.',
        ],
      },
      {
        id: 'limits',
        heading: 'Limits',
        paragraphs: [
          'There is no range. The estimate is one number, with no lower or upper limit.',
          'It uses two timestamps: the first block of the period and the latest block. Miners set timestamps, which can be out of order by an hour or more, so early in a period the estimate moves a lot.',
          'It does not apply the protocol\'s limit. One adjustment can change difficulty by at most a factor of 4 either way; the estimate is not capped.',
          'Cutting the average to whole seconds raises the estimate slightly, by up to about 0.17 percentage points when blocks take about 600 seconds.',
          'The protocol compares the time across 2,015 block intervals with two weeks. At the end of a period, this makes the actual change about 0.05 percentage points higher than the formula gives.',
          'It does not model hashrate. If machines join or leave the network during the rest of the period, the actual adjustment will differ.',
        ],
      },
      {
        id: 'where',
        heading: 'Where it is shown',
        paragraphs: [
          'The difficulty history page shows the estimate with the block it was read at and the exact values from the data service. When the service falls behind, the page says Data delayed and shows no estimate.',
        ],
      },
    ],
  },
]

export const getDataMethod = (slug: string) => dataMethods.find(method => method.slug === slug)
