import { site } from './site'

/**
 * The one place that decides each page's next step. The shared layout renders it above
 * the footer, so pages never hand-write their closing call to action. The homepages are
 * left out: their hero already carries the next step.
 */
export type NextStepLink = { label: string; href: string; cta: string; external?: boolean }
export type NextSteps = { primary: NextStepLink; secondary?: NextStepLink }

const step = {
  enterApp: { label: 'Enter app', href: site.appUrl, cta: 'app', external: true },
  contact: { label: 'Contact the team', href: '/contact', cta: 'contact' },
  diligence: { label: 'Read the diligence page', href: '/diligence', cta: 'diligence' },
  requestPack: { label: 'Request the diligence pack', href: '/contact', cta: 'diligence-request' },
  contractDocs: { label: 'Read the contract docs', href: '/docs/what-doefin-settles-on', cta: 'docs' },
  estimate: { label: 'Estimate your exposure', href: '/tools/difficulty-exposure', cta: 'calculator' },
  planHedge: { label: 'Plan a hedge', href: '/tools/hedge-planner', cta: 'planner' },
  openMarkets: { label: 'See open markets', href: '/markets', cta: 'institutions' },
  calculatorGuides: { label: 'Read the calculator guides', href: '/academy#guides', cta: 'guides' },
  dataset: { label: 'Download the dataset', href: '/api/v3/research/v1/dataset?format=csv', cta: 'dataset' },
  follow: { label: 'Follow adjustments on X', href: site.xUrl, cta: 'follow', external: true },
} satisfies Record<string, NextStepLink>

const rules: { match: RegExp; steps: NextSteps }[] = [
  { match: /^\/product(?:\/|$)/, steps: { primary: step.enterApp, secondary: step.contractDocs } },
  { match: /^\/for\/miners$/, steps: { primary: step.planHedge, secondary: step.contact } },
  { match: /^\/for\/funds$/, steps: { primary: step.openMarkets, secondary: step.contact } },
  { match: /^\/about$/, steps: { primary: step.contact, secondary: step.diligence } },
  { match: /^\/diligence$/, steps: { primary: step.requestPack, secondary: step.enterApp } },
  { match: /^\/contact$/, steps: { primary: step.diligence } },
  { match: /^\/docs(?:\/|$)/, steps: { primary: step.enterApp, secondary: step.contact } },
  { match: /^\/markets$/, steps: { primary: step.enterApp, secondary: step.contractDocs } },
  { match: /^\/tools\/hedge-planner$/, steps: { primary: step.enterApp, secondary: step.contact } },
  { match: /^\/tools(?:\/|$)/, steps: { primary: step.enterApp, secondary: step.calculatorGuides } },
  { match: /^\/(?:data|methodology)(?:\/|$)/, steps: { primary: step.follow, secondary: step.dataset } },
  { match: /^\/research(?:\/|$)/, steps: { primary: step.dataset, secondary: step.follow } },
  { match: /^\/(?:academy|blog|glossary|learn|resources|newsletter)(?:\/|$)/, steps: { primary: step.estimate, secondary: step.follow } },
  { match: /^\/(?:terms|privacy|rewards-terms)$/, steps: { primary: step.contact } },
]

/** Null for the homepages, the invite page and anything without a rule. */
export function nextStepsFor(pathname: string): NextSteps | null {
  const path = pathname.split(/[?#]/)[0].replace(/(.)\/$/, '$1')
  return rules.find(rule => rule.match.test(path))?.steps ?? null
}
