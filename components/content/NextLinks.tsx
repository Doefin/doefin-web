import Link from '@/components/routing/SiteLink'
import { formatContentDate } from '@/lib/content-dates'

/**
 * Slot S10 — where to go next.
 *
 * Three descriptive links, never "learn more": down to the definition, across to a
 * sibling, forward to the tool or dataset. It sits ABOVE the ask (S11) on purpose —
 * a reader who is not converting should still leave with somewhere to go.
 */
export function NextLinks({ items, className = '' }: { items: { href: string; label: string; note: string }[]; className?: string }) {
  if (!items.length) return null
  return (
    <nav aria-labelledby="next-links" className={'mt-16 border-t border-white/[0.07] pt-8 ' + className}>
      <h2 id="next-links" className="text-xs font-bold uppercase tracking-[0.12em] text-muted">
        Where to go next
      </h2>
      <ul className="mt-4 grid gap-4 sm:grid-cols-3">
        {items.map((i) => (
          <li key={i.href}>
            <Link href={i.href} className="group block">
              <span className="block font-semibold leading-snug tracking-[-0.015em] group-hover:text-brand">
                {i.label}
              </span>
              <span className="mt-1 block text-[14px] leading-relaxed text-muted">{i.note}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}


/** "Last reviewed <date>." at the foot of a page. Always pass the page's own review date. */
export function Reviewed({ date }: { date: string }) {
  return (
    <p className="mt-12 border-t border-white/[0.07] pt-6 text-xs text-muted/70">
      Last reviewed{' '}
      <time dateTime={date}>
        {formatContentDate(date)}
      </time>
      .
    </p>
  )
}
