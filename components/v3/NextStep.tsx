import Link from '@/components/routing/SiteLink'
import { Container } from '@/components/layout/Container'
import type { NextStepLink, NextSteps } from '@/lib/next-steps'
import { Arrow } from './Arrow'

const base = 'inline-flex min-h-11 items-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold transition-colors'
const styles = {
  primary: `${base} bg-brand text-white hover:bg-brand/90`,
  secondary: `${base} border border-white/20 text-highlight hover:border-white/40`,
}

function StepLink({ link, kind }: { link: NextStepLink; kind: keyof typeof styles }) {
  const props = { className: styles[kind], 'data-v3-cta': link.cta, 'data-v3-placement': 'next-step' }
  return link.external
    ? <a href={link.href} {...props}>{link.label} <Arrow diagonal /></a>
    : <Link href={link.href} {...props}>{link.label} <Arrow /></Link>
}

/** The page's next step, from lib/next-steps.ts. Rendered once, by the shared layout. */
export function NextStep({ steps }: { steps: NextSteps }) {
  return <section aria-label="Next step" className="border-t border-white/10">
    <Container className="flex flex-wrap items-center gap-3 py-7 sm:py-9">
      <StepLink link={steps.primary} kind="primary" />
      {steps.secondary && <StepLink link={steps.secondary} kind="secondary" />}
    </Container>
  </section>
}
