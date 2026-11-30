import type { Metadata } from 'next'
import { Manrope } from 'next/font/google'
import { site } from '@/lib/site'
import { languages, type Language } from '@/lib/languages'
import { robotsFor } from '@/lib/indexing'
import '@/app/globals.css'

// Manrope is the brand typeface, carried over from the trading app. The standalone 404
// (app/global-not-found.tsx) renders its own <html> and reuses it.
export const manrope = Manrope({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-manrope',
  display: 'swap',
})

/**
 * NOTE: this file is a SERVER component and must stay one.
 * Marking it "use client" is what makes the trading app return an empty body to
 * crawlers, and it also makes `export const metadata` impossible on every page
 * beneath it. See .claude/CLAUDE.md.
 */
export const documentMetadata: Metadata = {
  metadataBase: new URL(site.url),
  // Pages set their own robots through seo(); this covers any that do not.
  robots: robotsFor('/'),
}

export function SiteDocument({ children, language = 'en' }: { children: React.ReactNode; language?: Language }) {
  return (
    <html lang={languages[language].tag} className={manrope.variable}>
      <body>
        {children}
      </body>
    </html>
  )
}
