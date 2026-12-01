import Link from '@/components/routing/SiteLink'
import { allGlossary } from '@/content'
import { hubFor, KIND_LABEL, refFor, related } from '@/content/graph'

/**
 * "Related on Doefin": up to three pages that share this page's glossary terms or topics,
 * each of a different kind, then a link up to the page's topic hub. Derived from
 * content/graph.ts; nothing is padded, so a page with no real neighbours shows only its hub.
 */
export async function RelatedLinks({ href, title = 'Related on Doefin' }: { href: string; title?: string }) {
  const terms = await allGlossary().catch(() => [])
  const ref = await refFor(href, terms)
  if (!ref) return null
  const items = await related(ref, terms, 3)
  const hub = hubFor(ref)
  if (!items.length && !hub) return null
  return <nav aria-labelledby="related-title" className="mt-12 border-t border-white/10 pt-7">
    <h2 id="related-title" className="text-lg font-bold">{title}</h2>
    {items.length > 0 && <ul className="mt-4 space-y-4" role="list">{items.map(item => <li key={item.href}>
      <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-subtle">{KIND_LABEL[item.kind]}</p>
      <Link href={item.href} className="mt-1 inline-block font-semibold text-highlight underline-offset-4 hover:underline">{item.title}</Link>
      <p className="mt-1 text-sm leading-relaxed text-subtle">{item.summary}</p>
    </li>)}</ul>}
    {hub && <Link href={hub.href} className="mt-5 inline-flex min-h-11 items-center text-sm font-semibold text-highlight underline-offset-4 hover:underline">Topic: {hub.title} <span className="ml-2" aria-hidden="true">→</span></Link>}
  </nav>
}
