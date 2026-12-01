/**
 * The audience pages (/for/<slug>). One short template for every audience: the shape is
 * fixed here so a page cannot grow back into a tool. Depth lives on the pages each one
 * links to under "Go deeper".
 */

type Three<T> = readonly [T, T, T]

export type AudienceLink = { label: string; href: string }
/** The hero button. `cta` is the measurement label from lib/v3-measurement.ts. */
export type AudienceCta = AudienceLink & { cta: 'planner' | 'institutions' | 'contact' }

/** Which live figure the hero shows. The resolver in lib/server/audience-proof.ts reads it. */
export type AudienceProofKind = 'production' | 'markets'

export type AudiencePage = {
  /** The path segment after /for/. Permanent once published. */
  slug: string
  /** Shown in the menu, the footer and the homepage. */
  navLabel: string
  seo: { title: string; description: string }
  eyebrow: string
  h1: string
  subhead: string
  proof: AudienceProofKind
  primaryCta: AudienceCta
  secondaryCta: AudienceLink
  /** The reader's problem in their own words, then the result. */
  cards: Three<{ title: string; body: string }>
  steps: Three<{ title: string; body: string }>
  /** One illustrative worked example, gross and before fees. */
  example: { text: string; note: string }
  /** Who it is for, what settles it, what it does not cover and the risk line. */
  trust: string
  /** 5 to 8 questions. Every answer is in the HTML. */
  faq: readonly { q: string; a: string }[]
  /** 3 to 5 links to the articles, tools and data that carry the detail. */
  goDeeper: readonly AudienceLink[]
  /** The schema.org audience the page is written for. */
  audienceType: string
}
