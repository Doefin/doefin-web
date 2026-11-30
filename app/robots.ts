import type { MetadataRoute } from 'next'
import { indexingEnabled } from '@/lib/indexing'
import { site } from '@/lib/site'

/**
 * With the indexing switch off (staging, previews, local), every crawler is turned away.
 *
 * With it on, AI crawlers are allowed explicitly rather than by omission: a default-deny
 * CDN rule or a wildcard mistake is the common way this silently breaks. A crawler that
 * matches a named group ignores the * group, so every group repeats the same disallows.
 */
export default function robots(): MetadataRoute.Robots {
  if (!indexingEnabled) return { rules: [{ userAgent: '*', disallow: '/' }] }

  const disallow = ['/studio', '/api/', '/ingest/']
  const agents = [
    'GPTBot',
    'OAI-SearchBot',
    'ChatGPT-User',
    'ClaudeBot',
    'Claude-Web',
    'PerplexityBot',
    'Google-Extended',
    'CCBot',
    'Bingbot',
    'Googlebot',
  ]
  return {
    rules: [
      ...agents.map((userAgent) => ({ userAgent, allow: '/', disallow })),
      { userAgent: '*', allow: '/', disallow },
    ],
    sitemap: `${site.url}/sitemap.xml`,
  }
}
