/** Real built-route regressions against isolated query-shaped CMS fixtures.
 * No network writes, website-source overrides or production credentials. */
import { outOfScopeEntry } from './lib/live-routes.mjs'
import assert from 'node:assert/strict'
import { mkdir,writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { spawn } from 'node:child_process'
import { fixtureBuild } from './lib/fixture-build.mjs'
import { editorialFixture } from './lib/editorial-fixture.mjs'
const port=Number(process.argv.find(a=>a.startsWith('--port='))?.slice(7)??3061)
assert(Number.isInteger(port)&&port>1024&&port<65536)
await mkdir('work',{recursive:true})
const file=resolve(`work/docs-runtime-${port}.json`),base=`http://127.0.0.1:${port}`,original=editorialFixture()
// Docs switched off for launch (lib/launch-scope.ts) are 404s and listed nowhere, even while published.
const liveDocs=original.docs.filter(doc=>!outOfScopeEntry(`/docs/${doc.slug}`)),offDocs=original.docs.filter(doc=>outOfScopeEntry(`/docs/${doc.slug}`))
let fixture=structuredClone(original),output=''
const save=()=>writeFile(file,JSON.stringify(fixture));await save()
const build = await fixtureBuild(port)
const server=spawn(process.execPath, [build.next,'start','--hostname','127.0.0.1','--port',String(port)],{cwd:build.dir,env:{...process.env,NODE_OPTIONS:`--require=${resolve('scripts/lib/mock-sanity.cjs')}`,DOEFIN_GLOSSARY_TEST_FIXTURE:file},stdio:['ignore','pipe','pipe']})
server.stdout.on('data',b=>{output+=b});server.stderr.on('data',b=>{output+=b})
const get=async(path,status=200)=>{const response=await fetch(base+path,{headers:{'user-agent':'Googlebot',...build.fresh}});assert.equal(response.status,status,path);return response.text()}
const dom=html=>html.replace(/<script[\s\S]*?<\/script>/g,'')
const schemas=html=>[...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map(m=>JSON.parse(m[1]))
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#x27;')
try{
 for(let attempt=0;;attempt++){try{await fetch(base+'/robots.txt');break}catch{if(attempt>40||server.exitCode!==null)throw new Error(output);await new Promise(r=>setTimeout(r,250))}}
 for(const doc of offDocs)await get(`/docs/${doc.slug}`,404)
 for(const doc of liveDocs){
  const path='/docs/'+doc.slug,html=await get(path),body=dom(html)
  const prose=body.replace(/<\/?a\b[^>]*>/g,'') // Glossary terms are linked at their first mention.
  assert(html.includes(`<link rel="canonical" href="https://doefin.com${path}"`));assert(html.includes('<meta name="robots" content="noindex, nofollow"'))
  assert(body.includes('<h1')&&body.includes(esc(doc.title)))
  const dates=[...body.matchAll(/<time\b[^>]*dateTime="([^"]+)"/gi)].map(m=>m[1]);assert.deepEqual(dates,[doc.reviewedAt],path)
  const ids=[...body.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length,path)
  for(const section of doc.sections){
   assert.equal(ids.filter(id=>id===section.id).length,1);assert(body.includes(`href="#${section.id}"`))
   for(const text of [...section.paragraphs??[],...section.steps??[],...(section.definitions??[]).flatMap(d=>[d.term,d.definition])])assert(prose.includes(esc(text)),`${doc.slug}: original content`)
  }
  const crumb=schemas(html).find(s=>s['@type']==='BreadcrumbList');assert.equal(crumb.itemListElement.at(-1).name,doc.title)
  assert(!/article:(?:published|modified)_time/.test(html));assert(!schemas(html).some(s=>s.datePublished||s.dateModified),'Do not infer publication metadata from review')
 }
 await get('/docs/no-published-doc',404)
 const index=dom(await get('/docs'));for(const doc of liveDocs)assert(index.includes(`href="/docs/${doc.slug}"`));for(const doc of offDocs)assert(!index.includes(`href="/docs/${doc.slug}"`))
 const discovery=await get('/llms.txt');for(const doc of liveDocs)assert(discovery.includes(`https://doefin.com/docs/${doc.slug}`));for(const doc of offDocs)assert(!discovery.includes(`https://doefin.com/docs/${doc.slug}`))
 const future={...structuredClone(original.docs[0]),_id:'docs-future-guide',slug:'future-guide',title:'Future guide',summary:'A guide published after the build.',group:'Reference',sortOrder:1000,sections:[{id:'original-deep-link',title:'Original heading',paragraphs:['Future paragraph.']}],related:[]}
 delete future.reviewedAt;delete future.reviewDateSource;delete future.related
 fixture.docs.push(future);await save()
 let html=await get('/docs/future-guide');assert(!/<time\b/.test(dom(html)));assert(!schemas(html).some(s=>s.datePublished||s.dateModified));assert(dom(await get('/docs')).includes('/docs/future-guide'));assert((await get('/llms.txt')).includes('/docs/future-guide'))
 future.title='Edited title';future.sections[0].title='Edited heading';future.group='Use the app';future.sortOrder=0;await save()
 html=dom(await get('/docs/future-guide'));assert(html.includes('id="original-deep-link"'));assert(html.includes('href="#original-deep-link"'));assert(html.includes('Edited heading'))
 const hostile='</script><script>globalThis.__docsXssProbe=true</script>'
 future.title=hostile;future.summary=hostile;future.sections[0].paragraphs=[hostile];await save()
 html=await get('/docs/future-guide');assert.equal(schemas(html).find(s=>s['@type']==='BreadcrumbList').itemListElement.at(-1).name,hostile);assert(!html.includes('<script>globalThis.__docsXssProbe'));assert(dom(html).includes('&lt;/script&gt;'))
 for(const id of ['main','v3-mobile-menu','v3-navigation-0','article-body','article-next','docs-content','docs-resources']){
  fixture=structuredClone(original);fixture.docs[0].sections[0].id=id;await save();const body=dom(await get('/docs/overview',500));const ids=[...body.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length)
 }
 fixture=structuredClone(original);fixture.docs[0].sections[1].id=fixture.docs[0].sections[0].id;await save();await get('/docs/overview',500)
 fixture=structuredClone(original);fixture.docs[0].optionalLinks=[{href:'javascript:alert(1)',label:'Unsafe link'}];await save();await get('/docs/overview',500)
 fixture=structuredClone(original)
 fixture.docs=fixture.docs.filter(doc=>doc.slug!=='smart-contracts').map(doc=>({...doc,related:doc.related.map(ref=>ref._ref==='docs-smart-contracts'?{...ref,target:null}:ref)}));await save()
 await get('/docs/smart-contracts',404)
 assert(!(await get('/llms.txt')).includes('/docs/smart-contracts'))
 for(const path of ['/','/product','/for/funds','/about','/docs/overview']){
  const body=dom(await get(path));assert(!body.includes('href="/docs/smart-contracts"'),path+' absent target');assert(body.includes('data-docs-fallback="missing"'),path+' labeled fallback')
 }
 // Canonical absolute CMS links share relative availability; external origins
 // remain untouched, including matching pathnames on a different host.
 fixture.docs.find(doc=>doc.slug==='overview').optionalLinks=[
  {href:'https://doefin.com/docs/smart-contracts?ref=a#missing-section',label:'Canonical unavailable guide'},
  {href:'https://external.example/docs/smart-contracts?ref=a#missing-section',label:'External guide'},
  {href:'https://doefin.com/docs/key-terms?ref=a#underlying-and-market',label:'Canonical published guide'},
 ];await save()
 let optional=dom(await get('/docs/overview'))
 assert(!optional.includes('href="https://doefin.com/docs/smart-contracts'))
 assert(optional.includes('data-docs-fallback="missing"'))
 assert(optional.includes('href="https://external.example/docs/smart-contracts?ref=a#missing-section"'))
 assert(optional.includes('href="https://doefin.com/docs/key-terms?ref=a#underlying-and-market"'))
 fixture.docsManifestStatus=503;await save();optional=dom(await get('/docs/overview'))
 assert(!optional.includes('href="https://doefin.com/docs/smart-contracts'))
 assert(optional.includes('href="https://doefin.com/docs/key-terms?ref=a#underlying-and-market"'))
 assert(optional.includes('data-docs-fallback="missing"'))
 assert(optional.includes('href="/docs/smart-contracts"'),'Unknown publication status preserves requested destination')
 assert(optional.includes('href="https://external.example/docs/smart-contracts?ref=a#missing-section"'))
 // A healthy validated full Docs snapshot is authoritative inside its layout,
 // even if the independent lightweight shell manifest fails or is malformed.
 for(const manifestState of [{docsManifestStatus:503},{docsManifest:{malformed:true}}]){
  fixture={...structuredClone(original),...manifestState};await save()
  const index=dom(await get('/docs')),overview=dom(await get('/docs/overview'))
  for(const doc of liveDocs)assert(index.includes(`href="/docs/${doc.slug}"`),'Healthy body keeps real card/sidebar targets')
  assert(index.includes('<h3'),'Actual card children/labels remain present')
  const article=overview.match(/<article id="docs-content"[^>]*>([\s\S]*?)<\/article>/)[1]
  assert(!article.includes('data-docs-fallback="unavailable"'))
  assert(article.includes('href="/docs/bitcoin-mining-difficulty"'))
  assert(overview.includes('href="/docs/smart-contracts"'),'Global shell keeps intended links when manifest is unavailable')
 }
 fixture=structuredClone(original);fixture.docsStatus=503;await save()
 await get('/docs',500);await get('/docs/overview',500)
 // /llms.txt is an ISR route reading cached Sanity fetches: an outage keeps the last good list, never one without the docs.
 assert((await get('/llms.txt')).includes('https://doefin.com/docs/overview'))
 for(const path of ['/privacy','/product','/blog']){const body=dom(await get(path));assert(body.includes('href="/docs/smart-contracts"'));assert(!body.includes('data-docs-fallback="unavailable"'))}
 fixture=structuredClone(original);fixture.docs[0].sections=null;await save()
 await get('/docs/overview',500);await get('/privacy');await get('/product')
 fixture=structuredClone(original);fixture.docs=[];await save();assert(dom(await get('/docs')).includes('No documentation is currently published'));await get('/docs/overview',404)
 fixture=structuredClone(original);await save()
 await get('/glossary/hashrate');await get('/blog/reading-a-hashrate-chart-honestly');await get('/academy/guides/difficulty-exposure')
 console.log('All18 built Docs parity/anchors/dates, future routes, hostile content, unpublish/discovery/curated fallback, error/empty states and unrelated-route isolation passed.')
}finally{server.kill('SIGTERM')}
