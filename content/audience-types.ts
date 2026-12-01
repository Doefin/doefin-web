/**
 * The persona pages (/for/<slug>). Each speaks to one reader in that reader's words, with
 * that reader's own incentive and call to action, and one small interactive piece that
 * links out to the full tool. The shape is fixed here so a page cannot grow into a tool.
 */

type Three<T> = readonly [T, T, T]

export type AudienceLink = { label: string; href: string }
/** A hero button. `cta` is the measurement label from lib/v3-measurement.ts. */
export type AudienceCta = AudienceLink & { cta: 'planner' | 'institutions' | 'contact' | 'app' | 'evidence' | 'resources' }

/** Which live figure the hero shows, if any. The resolver is lib/server/audience-proof.ts. */
export type AudienceProofKind = 'production' | 'markets'

/** The small interactive piece. Media gets the latest figure with a citation instead. */
export type AudienceWidgetKind = 'fleet-shortfall' | 'view-position' | 'pool-exposure' | 'price-view' | 'borrower-coverage' | 'media-figure'

export type AudienceGroup = 'Mining' | 'Capital' | 'Ecosystem'

export type AudiencePage = {
  /** The path segment after /for/. Permanent once published. */
  slug: string
  /** Shown in the "Who it is for" menu, the footer and the homepage. */
  navLabel: string
  group: AudienceGroup
  seo: { title: string; description: string }
  eyebrow: string
  h1: string
  subhead: string
  proof?: AudienceProofKind
  primaryCta: AudienceCta
  secondaryCta: AudienceLink
  /** The reader's problem in their own words, then what changes. */
  cards: Three<{ title: string; body: string }>
  widget?: { kind: AudienceWidgetKind; title: string; intro: string; tool?: AudienceLink }
  steps: Three<{ title: string; body: string }>
  /** Why this reader can trust it: two or three points. */
  proofPoints: readonly { title: string; body: string }[]
  /** Who it is for, what settles it, what it does not cover and the risk line. */
  trust: string
  /** 4 to 8 questions, the reader's objections first. Every answer is in the HTML. */
  faq: readonly { q: string; a: string }[]
  /** 3 to 5 links to the articles, tools and data that carry the detail. */
  goDeeper: readonly AudienceLink[]
  /** The schema.org audience the page is written for. */
  audienceType: string
}
