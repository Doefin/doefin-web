import { createElement, type ReactNode } from 'react'
import type { Metadata } from 'next'
import { pageTitle, seo } from '@/lib/seo'
import { isLive } from '@/lib/launch-scope'

// Explicit imports make the complete preview graph visible to the Next.js build.
// Shared pages live under V3 and remain Server Components.
import * as Product from '@/components/v3/pages/ProductPage'
import * as Settlement from '@/components/v3/pages/SettlementPage'
import * as Door from '@/components/v3/door/DoorPage'
import * as Tools from '@/components/v3/V3ToolsIndex'
import * as Tool from '@/components/v3/V3ToolPage'
import * as HedgePlanner from '@/components/v3/pages/HedgePlannerPage'
import * as Markets from '@/components/v3/pages/MarketsPage'
import * as Learn from '@/components/v3/V3Learn'
import * as Tutorial from '@/components/v3/pages/TutorialPage'
import * as SampleReport from '@/components/v3/V3ForecastExample'
import * as Research from '@/components/v3/ResearchIndex'
import * as Report from '@/components/v3/V3ReportPage'
import * as Data from '@/components/v3/V3DataIndex'
import * as Difficulty from '@/components/v3/V3Difficulty'
import * as Hashrate from '@/components/v3/V3Hashrate'
import * as Methodology from '@/components/v3/V3Methodology'
import * as MethodologyHub from '@/components/v3/V3MethodologyHub'
import * as DataMethod from '@/components/v3/V3DataMethod'
import * as DataApi from '@/components/v3/data/DataApiPage'
import * as Example from '@/components/v3/pages/WorkedExamplePage'
import * as About from '@/components/v3/V3About'
import * as Contact from '@/components/v3/V3Contact'
import * as Diligence from '@/components/v3/V3Diligence'
import * as Privacy from '@/components/v3/V3Privacy'
import * as Terms from '@/components/v3/pages/TermsPage'

type PageResult = ReactNode | Promise<ReactNode>
type StaticPage = { default: () => PageResult } & ({ metadata: Metadata } | { generateMetadata: () => Promise<Metadata> })
type DynamicPage<P extends Record<string, string>> = {
  default: (props: { params: Promise<P> }) => PageResult
  generateStaticParams: () => P[]
  generateMetadata: (props: { params: Promise<P> }) => Metadata | Promise<Metadata>
}

export type V3Route = {
  /** Root-relative path without a leading slash. */
  path: string
  render: () => ReactNode
  metadata: () => Metadata | Promise<Metadata>
}

function staticRoute(path: string, page: StaticPage): V3Route {
  return {
    path,
    render: () => createElement(page.default),
    // A page whose title carries live data exports generateMetadata instead.
    metadata: () => 'generateMetadata' in page ? page.generateMetadata() : page.metadata,
  }
}

function dynamicRoutes<P extends Record<string, string>>(
  page: DynamicPage<P>,
  pathFor: (params: P) => string,
): V3Route[] {
  return page.generateStaticParams().map(params => ({
    path: pathFor(params),
    render: () => createElement(page.default, { params: Promise.resolve(params) }),
    metadata: () => page.generateMetadata({ params: Promise.resolve(params) }),
  }))
}

/**
 * The complete V3 product journey, reference routes and supporting content.
 * Home, resources, newsletter and internal prototype review have dedicated V3 pages.
 */
export const v3Routes: readonly V3Route[] = [
  staticRoute('product', Product),
  staticRoute('product/settlement', Settlement),
  // One short template for every audience: content/audiences.ts.
  ...dynamicRoutes(Door, ({ audience }) => `for/${audience}`),
  staticRoute('markets', Markets),
  staticRoute('tools', Tools),
  // Not one of previewTools(): the planner reads live markets, so it has its own page.
  staticRoute('tools/hedge-planner', HedgePlanner),
  ...dynamicRoutes(Tool, ({ slug }) => `tools/${slug}`),
  staticRoute('learn', Learn),
  staticRoute('learn/difficulty-exposure', Tutorial),
  staticRoute('research/evaluating-a-forecast', SampleReport),
  staticRoute('research', Research),
  ...dynamicRoutes(Report, ({ slug }) => `research/${slug}`),
  staticRoute('data', Data),
  staticRoute('data/difficulty', Difficulty),
  staticRoute('data/hashrate', Hashrate),
  staticRoute('data/api', DataApi),
  // The per-period pages, /data/difficulty/epoch/<n>, have their own route: their list comes from the dataset.
  staticRoute('methodology', MethodologyHub),
  ...dynamicRoutes(Methodology, ({ metric }) => `methodology/${metric}`),
  ...dynamicRoutes(DataMethod, ({ metric }) => `methodology/${metric}`),
  ...dynamicRoutes(Example, ({ tool, case: example }) => `tools/${tool}/example/${example}`),
  staticRoute('about', About),
  staticRoute('contact', Contact),
  staticRoute('diligence', Diligence),
  staticRoute('privacy', Privacy),
  staticRoute('terms', Terms),
// Pages switched off for launch (lib/launch-scope.ts) are not built and return 404.
].filter(route => isLive(`/${route.path}`))

const routesByPath = new Map(v3Routes.map(route => [route.path, route]))
if (routesByPath.size !== v3Routes.length) throw new Error('Duplicate V3 supporting route')

export function getV3Route(path: string[]): V3Route | undefined {
  return routesByPath.get(path.join('/'))
}

/** Imported pages do not inherit their source route's metadata automatically. */
export async function v3RouteMetadata(route: V3Route): Promise<Metadata> {
  const source = await route.metadata()
  const base = seo({
    title: 'Doefin preview',
    description: source.description ?? '',
    path: `/${route.path}`,
  })
  return {
    ...base,
    ...source,
    ...(typeof source.title === 'string' ? { title: pageTitle(source.title) } : {}),
    alternates: { ...source.alternates, ...base.alternates },
    openGraph: { ...base.openGraph, ...source.openGraph, url: base.openGraph?.url, images: base.openGraph?.images },
    twitter: { ...base.twitter, ...source.twitter, images: base.twitter?.images },
    robots: base.robots,
  }
}
