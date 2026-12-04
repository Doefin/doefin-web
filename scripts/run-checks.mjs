/**
 * Runs the site's checks in groups and prints one summary line per check.
 *
 *   node scripts/run-checks.mjs static                     no build needed
 *   node scripts/run-checks.mjs site --base=<running site>  after `npm run build` and `next start`
 *   node scripts/run-checks.mjs runtime                    after `npm run build`; each starts its own fixture server
 *
 * CI runs all three (.github/workflows/site-checks.yml). A check belongs here only if it
 * passes on a correct site; one that guarded a finished migration is retired, not skipped.
 */
import { spawnSync } from 'node:child_process'

const groups = {
  static: [
    'check-about-authors', 'check-bitcoin-analytics', 'check-calculator-maths', 'check-difficulty-impact',
    'check-docs', 'check-docs-schema-import', 'check-editorial', 'check-editorial-schema-import',
    'check-glossary-audit-regressions', 'check-home-faq', 'check-links', 'check-market-review-support',
    'check-navigation', 'check-p0-corrections', 'check-public-markets', 'check-readable-numbers', 'check-research-archive',
    'check-research-methodology', 'check-sanity-glossary', 'check-scenario-brief', 'check-settlement-wording',
    'check-tool-guides', 'check-tools', 'check-v3-measurement', 'check-v3-metadata', 'check-v3-prototype-review',
    'check-v3-publication', 'check-voice-draft-regressions',
  ],
  site: [
    'check-crawlable', 'check-seo', 'check-dates', 'check-graph', 'check-datasets', 'check-launch-scope', 'check-settlement-wording',
    // check-research-http is out while research is switched off for launch (lib/launch-scope.ts); add it back with research.
    ['check-v3-routes', '--built'], ['check-v3-metadata', '--built'], 'check-p1-journey',
  ],
  runtime: ['check-docs-runtime', 'check-editorial-runtime', 'check-glossary-runtime', 'check-tool-guides-runtime'],
}

const [group] = process.argv.slice(2)
const base = process.argv.find(arg => arg.startsWith('--base='))
if (!groups[group]) { console.error(`Usage: node scripts/run-checks.mjs <${Object.keys(groups).join('|')}> [--base=<url>]`); process.exit(1) }
if (group === 'site' && !base) { console.error('The site group needs --base=<running site>.'); process.exit(1) }

const results = []
for (const entry of groups[group]) {
  const [name, ...extra] = [entry].flat()
  const args = ['--experimental-strip-types', '--no-warnings', `scripts/${name}.mjs`, ...extra, ...(group === 'site' ? [base] : [])]
  const started = Date.now()
  const run = spawnSync(process.execPath, args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
  const seconds = ((Date.now() - started) / 1000).toFixed(1)
  const ok = run.status === 0
  results.push({ name, ok })
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${extra.length ? ' ' + extra.join(' ') : ''}  (${seconds}s)`)
  if (!ok) {
    const output = `${run.stdout}\n${run.stderr}`.split('\n').filter(line => line.trim() && !/^\s+at /.test(line)).slice(-15).join('\n')
    console.log(output.replace(/^/gm, '      '))
  }
}
const failed = results.filter(result => !result.ok)
console.log(`\n${results.length - failed.length}/${results.length} ${group} checks passed.`)
process.exit(failed.length ? 1 : 0)
