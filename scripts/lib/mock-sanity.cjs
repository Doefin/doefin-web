// Explicit local runtime-regression preload. Never imported by website source.
const fs = require('node:fs')
const file = process.env.DOEFIN_GLOSSARY_TEST_FIXTURE
if (!file) throw new Error('Runtime fixture file is required for the test preload')
// Reads added after the first fixtures, keyed by a word only their query contains. The team
// query comes first: its works list names every content type (toolGuide, docPage,
// editorialArticle, researchReport), so the older keyword checks below would claim it.
const newer = query =>
  query.includes('"authorProfile"') ? 'team'
  : query.includes('"researchReport"') ? 'research'
  : query.includes('"aboutPage"') ? 'about'
  : query.includes('"homeFaqPlacement"') ? 'homeFaq'
  : undefined
const realFetch = globalThis.fetch
globalThis.fetch = async (input, init) => {
  const url = new URL(typeof input === 'string' || input instanceof URL ? input : input.url)
  if (url.hostname === 'yzvr33lo.api.sanity.io' && url.pathname === '/v2025-02-19/data/query/production') {
    const fixture = JSON.parse(fs.readFileSync(file, 'utf8'))
    const kind = newer(url.searchParams.get('query') ?? '')
    if (kind) {
      // A fixture without the key (the glossary check's bare array) answers like an outage,
      // except the team, whose absence is an empty list. Never falls through to the live API.
      const own = Array.isArray(fixture) ? {} : fixture
      const status = own[`${kind}Status`] ?? own.status ?? (Object.hasOwn(own, kind) || kind === 'team' ? undefined : 503)
      if (status) return new Response('Fixture API failure', { status })
      return new Response(JSON.stringify({ result: own[kind] ?? [] }), { status: 200, headers: { 'content-type': 'application/json' } })
    }
    const guides = url.searchParams.get('query')?.includes('toolGuide')
    const editorial = url.searchParams.get('query')?.includes('editorialArticle')
    const docs = url.searchParams.get('query')?.includes('docPage')
    const manifest = docs && !url.searchParams.get('query')?.includes('sections')
    const guideManifest = guides && !url.searchParams.get('query')?.includes('article')
    const result = guides ? (guideManifest && Object.hasOwn(fixture,'guidesManifest') ? fixture.guidesManifest : fixture.guides ?? []) : docs ? (manifest && Object.hasOwn(fixture,'docsManifest') ? fixture.docsManifest : fixture.docs ?? []) : Array.isArray(fixture) ? (editorial ? { topics: [], articles: [] } : fixture) : (editorial ? fixture.editorial : fixture.glossary)
    const status = guides ? (guideManifest ? fixture.guidesManifestStatus ?? fixture.guidesStatus ?? fixture.status : fixture.guidesStatus ?? fixture.status) : manifest ? fixture.docsManifestStatus ?? fixture.docsStatus ?? fixture.status : docs ? fixture.docsStatus ?? fixture.status : fixture.status
    if (status) return new Response('Fixture API failure', { status })
    return new Response(JSON.stringify({result}), {status:200,headers:{'content-type':'application/json'}})
  }
  return realFetch(input, init)
}
