/** Route/presentation contracts. No browser or legal certification is implied. */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import ts from 'typescript'

const transpile = path => ts.transpileModule(readFileSync(path, 'utf8'), { compilerOptions: { module: ts.ModuleKind.ESNext } }).outputText
const dataUrl = code => 'data:text/javascript;base64,' + Buffer.from(code).toString('base64')
async function load(path) {
  // lib/indexing.ts reads the launch scope; a data: module cannot resolve a relative import.
  return import(dataUrl(transpile(path).replace("from './launch-scope'", `from '${dataUrl(transpile('lib/launch-scope.ts'))}'`)))
}
const policy = await load('lib/v3-publication.ts')
const glossary = await load('content/glossary.ts')
const indexing = await load('lib/indexing.ts')
assert.equal(indexing.indexingEnabled, process.env.NEXT_PUBLIC_SITE_INDEXING === 'on', 'Indexing follows NEXT_PUBLIC_SITE_INDEXING only')
assert(indexing.unindexedPaths.includes('/invite'), 'Invite links are never indexed')
assert.deepEqual(policy.navigationGroups.map(group => group.label), ['Product', 'Who it is for', 'Tools', 'Data', 'Learn'])
// One menu on every page: there is no separate learning-page variant.
assert.equal(policy.isCommentaryPath, undefined, 'Learning pages use the same header as every other page')
const destinations = policy.navigationGroups.flatMap(group => group.sections.flatMap(section => section.items.map(item => item.href)))
assert.deepEqual([...destinations].sort(), [
  '/product', '/product/settlement', '/markets',
  '/for/mining-companies', '/for/miners', '/for/pools-and-hosting', '/for/funds', '/for/lenders', '/for/media', '/for/investors',
  '/docs', '/diligence', '/docs/risks-and-limitations', '/about', '/contact',
  '/tools', '/tools/difficulty-exposure', '/tools/hosting-effective-rate', '/tools/fleet-payback', '/tools/hedge-planner',
  '/data', '/data/difficulty', '/data/hashrate', '/data/api',
  '/methodology',
  '/learn', '/learn/difficulty-exposure', '/academy', '/academy#guides', '/blog', '/topics', '/glossary',
].sort())
for (const group of policy.navigationGroups) {
  assert(group.sections.some(section => section.items.includes(group.feature.item)), group.label)
}
assert.deepEqual(policy.navigationShortcuts().map(item => item.href), ['/product', '/tools/difficulty-exposure'])
assert.equal(policy.plannedCanonicalPath('/v3'), '/')
assert.equal(policy.plannedCanonicalPath('/v3/tools/difficulty-exposure?eh=2#result'), '/tools/difficulty-exposure?eh=2#result')
assert.equal(policy.plannedCanonicalPath('/v1/glossary/hashrate'), '/glossary/hashrate')
assert.equal(policy.plannedCanonicalPath('/v4'), '/')
for (const path of ['/api/v3/market-snapshot', 'https://example.com/v3', '/v31/learn', '/docs']) assert.equal(policy.plannedCanonicalPath(path), null)
assert.equal(glossary.glossary.length, 19)
for (const term of glossary.glossary) assert(term.shortDef.length < 160, `${term.slug}: ${term.shortDef.length} characters`)
const chrome = readFileSync('components/v3/Chrome.tsx', 'utf8')
assert(!chrome.includes('V3 preview'), 'The shared layout must omit the preview banner')
assert(chrome.includes('nextStepsFor(pathname)'), 'Every page takes its next step from lib/next-steps.ts')
const header = readFileSync('components/v3/SiteHeader.tsx', 'utf8')
assert(header.includes('<a href={site.appUrl}') && !header.includes('commentary'), 'Enter app is in the header on every page')
const english = JSON.parse(readFileSync('dictionaries/en/landing.json', 'utf8'))
assert(english.disclaimer.startsWith('For professional investors. You can lose the full amount paid for a position.'), 'Professional investor line and risk line must remain')
assert(!readFileSync('components/v3/V3Learn.tsx', 'utf8').includes('site.appUrl'), 'Learning index must remain educational')
const tutorial = readFileSync('components/v3/pages/TutorialPage.tsx', 'utf8')
const tutorialRelated = readFileSync('components/v3/TutorialRelatedContent.tsx', 'utf8')
assert(tutorial.includes('<TutorialRelatedContent {...tutorial.related} />'), 'Reused tutorial must use its V3-aware next-reading boundary')
assert(!tutorialRelated.includes('useSiteVersion'), 'The selected V3 tutorial must not depend on version switching')
assert(tutorialRelated.includes("href: '/docs/how-settlement-works'"), 'Tutorial must point to neutral settlement documentation')
assert(tutorialRelated.includes('action={action}'), 'Tutorial calculator actions must retain their supplied props')
assert(!tutorialRelated.includes('/product/settlement'), 'The V3 next-reading override must not promote the product route')
console.log('V3 publication contracts passed: one menu on every page, four-job discovery, next steps, indexing switch, risk line, and 19 short glossary definitions.')
