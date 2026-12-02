'use client'

import type { ReactNode } from 'react'
import Link from '@/components/routing/SiteLink'
import { usePathname } from 'next/navigation'
import { Container } from '@/components/layout/Container'
import { Logo } from '@/components/layout/Logo'
import { site } from '@/lib/site'
import { nextStepsFor } from '@/lib/next-steps'
import { NextStep } from './NextStep'
import { SiteHeader } from './SiteHeader'
import { languages, type Language } from '@/lib/languages'
import type { NavigationCopy } from '@/dictionaries'

export type ChromeLabels = {
  language: string
  main: string
  closeNavigation: string
  openNavigation: string
  browseDoefin: string
  contact: string
  enterApp: string
  tagline: string
  risk: string
  terms: string
  privacy: string
}

export function V3Chrome({ children, labels, language, navigation }: { children: ReactNode; labels: ChromeLabels; language: Language; navigation: NavigationCopy }) {
  const pathname = usePathname()
  const untrailed = pathname.replace(/\/$/, '')
  const isLanding = untrailed === '' || Object.values(languages).some(option => option.path === untrailed)
  const translate = (text: string) => navigation[text] ?? text
  // Every page the footer links to is in English. On a translated homepage, say so.
  const linkLang = language === 'en' ? undefined : 'en'
  // One footer and one next step for every page. The homepages carry their next step in the hero.
  const steps = isLanding ? null : nextStepsFor(pathname)
  const footerGroups = [
    { title: 'Product', links: [['How it works', '/product'], ['How settlement works', '/product/settlement'], ['Open markets', '/markets']] },
    { title: 'Who it is for', links: [['Mining companies', '/for/mining-companies'], ['Independent miners', '/for/miners'], ['Pools and hosting', '/for/pools-and-hosting'], ['Funds and desks', '/for/funds'], ['Lenders and banks', '/for/lenders'], ['Media and data', '/for/media'], ['Investors', '/for/investors']] },
    { title: 'Documentation', links: [['Start here', '/docs'], ['Contract mechanics', '/docs/what-doefin-settles-on'], ['Risks & limitations', '/docs/risks-and-limitations'], ['Technical review', '/docs/smart-contracts'], ['Key terms', '/docs/key-terms']] },
    { title: 'Resources', links: [['Open data', '/data'], ['Calculators', '/tools'], ['Academy & guides', '/academy'], ['Articles', '/blog'], ['Research', '/research'], ['Mining glossary', '/glossary']] },
    { title: 'Connect', links: [['About Doefin', '/about'], ['Diligence', '/diligence'], ['Contact the team', '/contact'], ['GitHub ↗', site.githubUrl], ['Enter app ↗', site.appUrl]] },
  ]
  return <>
    <SiteHeader pathname={pathname} isLanding={isLanding} language={language} labels={labels} translate={translate} />
    <main id="main" className="flex-1">
      {children}
    </main>
    {steps && <NextStep steps={steps} />}
    <footer className={'border-t border-white/10 bg-surface/20' + (isLanding ? ' v37-chrome' : '')}>
      <Container className="py-7 sm:py-10">
        <div className="grid grid-cols-2 gap-x-5 gap-y-6 sm:gap-10 lg:grid-cols-[1.2fr_1fr_1fr_1fr_1fr_1fr]">
          <div className="col-span-2 lg:col-span-1"><Logo href={language === 'en' ? '/' : languages[language].path} className="w-24" /><p className="mt-3 text-sm leading-relaxed text-subtle lg:max-w-[240px]">{labels.tagline}</p></div>
          {footerGroups.map(group => <div key={group.title}><p className="text-xs font-semibold uppercase tracking-[0.1em] text-subtle">{translate(group.title)}</p><ul className="mt-2 sm:mt-4">{group.links.map(([label, href]) => <li key={href}><Link href={href} hrefLang={href.startsWith('/') ? linkLang : undefined} className="inline-flex min-h-11 items-center text-sm text-subtle hover:text-body">{translate(label)}</Link></li>)}</ul></div>)}
        </div>
        <div className="mt-5 flex flex-wrap items-start justify-between gap-3 border-t border-white/10 pt-4 text-xs leading-relaxed text-subtle sm:mt-9 sm:gap-5 sm:pt-6">
          <p className="max-w-xl">{labels.risk}</p>
          <div className="flex flex-wrap gap-x-5"><Link href="/terms" hrefLang={linkLang} className="inline-flex min-h-11 items-center hover:text-body">{labels.terms}</Link><Link href="/privacy" hrefLang={linkLang} className="inline-flex min-h-11 items-center hover:text-body">{labels.privacy}</Link></div>
        </div>

      </Container>
    </footer>
  </>
}
