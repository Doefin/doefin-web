import type { ReactNode } from 'react'
import Link from '@/components/routing/SiteLink'
import { Breadcrumbs } from '@/components/content/Breadcrumbs'
import { Container } from '@/components/layout/Container'
import { getAuthor } from '@/content'
import { blobUrl, citation, DATA_CATALOG_PATH, DATA_REPO, datasetFiles, doiUrl, longDateTime, blockNumber, rawUrl, releaseUrl, wikidataUrl } from '@/lib/datasets'
import type { DataPackage, DatasetName, DatasetResource, Manifest } from '@/lib/server/datasets'
import { authorNode, jsonLd, pageNodeId, publisherRef } from '@/lib/seo'
import { site } from '@/lib/site'
import { CopyButton } from './CopyButton'

export const dataCopy = 'text-sm leading-[1.85] text-subtle'
export const dataLink = 'font-semibold text-highlight underline decoration-white/25 underline-offset-4 hover:decoration-highlight'

/** The licence sentence approved with the repository README. Change it there first. */
export const LICENCE_SENTENCE = 'You may share and adapt the data, including for commercial use, as long as you credit Doefin Research and link to the licence.'

export function DatasetShell({ eyebrow, title, lead, crumbs, children }: {
  eyebrow: string; title: string; lead: ReactNode; crumbs: { name: string; href: string }[]; children: ReactNode
}) {
  return <Container className="pb-16 pt-5 sm:pb-20 sm:pt-9">
    <div className="hidden sm:block"><Breadcrumbs items={crumbs} /></div>
    <header className="mt-2 max-w-4xl sm:mt-7">
      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-highlight">{eyebrow}</p>
      <h1 className="tabular mt-3 text-balance text-[32px] font-extrabold leading-[1.13] tracking-[-0.035em] sm:text-[46px]">{title}</h1>
      <div className="mt-4 max-w-3xl space-y-3 text-[15px] leading-[1.8] text-subtle sm:text-base">{lead}</div>
    </header>
    {children}
  </Container>
}

export function Section({ id, title, intro, children }: { id?: string; title: string; intro?: ReactNode; children: ReactNode }) {
  return <section id={id} aria-labelledby={id ? `${id}-title` : undefined} className="mt-12 scroll-mt-28 sm:mt-14">
    <div className="mb-5 max-w-3xl">
      <h2 id={id ? `${id}-title` : undefined} className="text-2xl font-extrabold tracking-[-0.025em] sm:text-[28px]">{title}</h2>
      {intro && <div className={'mt-3 ' + dataCopy}>{intro}</div>}
    </div>
    {children}
  </section>
}

/** Facts a reader or an assistant can lift out as they stand: each value carries its own context. */
export function KeyFacts({ items }: { items: { label: string; value: ReactNode; note?: ReactNode }[] }) {
  return <dl className="grid gap-px overflow-hidden rounded-panel border border-white/10 bg-white/10 sm:grid-cols-2">
    {items.map(item => <div key={item.label} className="bg-ink p-5">
      <dt className="text-xs text-subtle">{item.label}</dt>
      <dd className="tabular mt-2 text-lg font-extrabold tracking-[-0.02em] text-body">{item.value}</dd>
      {item.note && <dd className="mt-1 text-xs leading-[1.7] text-subtle">{item.note}</dd>}
    </div>)}
  </dl>
}

export function DataDelayed({ what }: { what: string }) {
  return <p role="status" className="mt-8 rounded-panel border border-caution/30 p-5 text-sm leading-relaxed text-subtle">
    <strong className="font-semibold text-body">Data delayed.</strong> {what} could not be loaded from the dataset files, so this page shows no substitute values. The files are at <a className={dataLink} href={DATA_REPO.url}>github.com/{DATA_REPO.slug}</a>.
  </p>
}

const size = (bytes: number) => bytes >= 1_000_000 ? `${(bytes / 1_000_000).toFixed(1)} MB` : `${Math.round(bytes / 1000)} KB`

/** Download links, licence and citation: everything needed to reuse the data, rendered as text. */
export function DownloadAndCite({ name, pkg, manifest, version }: { name: DatasetName; pkg: DataPackage; manifest: Manifest; version: string | null }) {
  const entry = manifest.datasets[name]
  const cite = citation(pkg)
  return <Section id="download" title="Download and cite" intro={<>Built at block {blockNumber(manifest.as_of_block.height)}, {longDateTime(manifest.as_of_block.time)}{version && <>, in release <a className={dataLink} href={releaseUrl(version)}>{version}</a></>}. The files update once a day.</>}>
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="rounded-panel border border-white/10 bg-surface/20 p-5 sm:p-6">
        <h3 className="text-sm font-bold">Files</h3>
        <ul className="mt-3 space-y-3 text-sm">
          {datasetFiles(name).map(file => {
            const facts = entry.files[file.file]
            return <li key={file.file}>
              <a className={dataLink} href={file.url}>{file.format}: {file.file}</a>
              {facts && <span className="tabular block text-xs text-subtle">{blockNumber(entry.rows)} rows, {size(facts.bytes)}. SHA-256 <code className="break-all">{facts.sha256}</code></span>}
            </li>
          })}
          <li><a className={dataLink} href={DATA_REPO.url}>Repository: github.com/{DATA_REPO.slug}</a></li>
          <li><a className={dataLink} href={DATA_REPO.datasheet}>Datasheet: how the data were made, and their limits</a></li>
          <li><a className={dataLink} href={blobUrl('datapackage.json')}>Field schema: datapackage.json</a></li>
          <li><Link className={dataLink} href="/data/api">Use the files as a free API, with no key</Link></li>
        </ul>
        <h3 className="mt-6 text-sm font-bold">Licence</h3>
        <p className={'mt-2 ' + dataCopy}><a className={dataLink} href={pkg.license.path}>{pkg.license.title} ({pkg.license.name.replace(/-/g, ' ')})</a>. {LICENCE_SENTENCE}</p>
      </div>
      <div className="rounded-panel border border-white/10 bg-surface/20 p-5 sm:p-6">
        <h3 className="text-sm font-bold">Cite this dataset</h3>
        <p className="mt-2 text-sm leading-relaxed text-body">{cite.text}</p>
        <div className="mt-3"><CopyButton text={cite.text} label="Copy the citation" /></div>
        <h3 className="mt-6 text-sm font-bold">BibTeX</h3>
        <pre className="mt-2 overflow-x-auto rounded-lg bg-ink/60 p-3 text-xs leading-relaxed text-body"><code>{cite.bibtex}</code></pre>
        <div className="mt-3"><CopyButton text={cite.bibtex} label="Copy the BibTeX" /></div>
        <p className={'mt-5 ' + dataCopy}>The DOI <a className={dataLink} href={doiUrl(pkg.conceptDoi)}>{pkg.conceptDoi}</a> always points to the latest version. Each difficulty adjustment is also a <a className={dataLink} href={DATA_REPO.releases}>release</a> with its own DOI, for citing exactly the data you used.</p>
        <ListedOn pkg={pkg} />
      </div>
    </div>
  </Section>
}

/** The data dictionary, read from the repository's datapackage.json. */
export function FieldTable({ resource }: { resource: DatasetResource }) {
  return <Section id="fields" title="Fields" intro={<>Every column of <code>{resource.name}.csv</code>, in order, as defined in the dataset&apos;s <a className={dataLink} href={blobUrl('datapackage.json')}>datapackage.json</a>.</>}>
    <div className="overflow-x-auto rounded-panel border border-white/10">
      <table className="w-full text-left text-sm">
        <caption className="sr-only">Fields of {resource.title}</caption>
        <thead className="bg-ink/25 text-xs text-subtle"><tr><th scope="col" className="px-4 py-3">Field</th><th scope="col" className="px-4 py-3">Type</th><th scope="col" className="px-4 py-3">Meaning</th></tr></thead>
        <tbody>{resource.fields.map(field => <tr key={field.name} className="border-t border-white/10 align-top">
          <th scope="row" className="px-4 py-3 font-mono text-xs font-semibold text-body">{field.name}</th>
          <td className="px-4 py-3 text-xs text-subtle">{field.type}</td>
          <td className="px-4 py-3 text-sm leading-relaxed text-subtle">{field.description}</td>
        </tr>)}</tbody>
      </table>
    </div>
  </Section>
}

/** Where else the dataset is registered, as plain links: the DOI record and the Wikidata item. */
export function ListedOn({ pkg }: { pkg: DataPackage }) {
  return <p className={'mt-3 ' + dataCopy}>
    Also registered on <a className={dataLink} href={doiUrl(pkg.conceptDoi)}>Zenodo</a>
    {pkg.wikidata && <> and on <a className={dataLink} href={wikidataUrl(pkg.wikidata)}>Wikidata ({pkg.wikidata})</a></>}.
  </p>
}

/**
 * FAIR Signposting (signposting.org): typed links in the page head that tell crawlers and
 * reference managers how to cite the data, its licence, its metadata and its files.
 * React places these <link> elements in <head>.
 */
export function SignpostLinks({ pkg, names }: { pkg: DataPackage; names: DatasetName[] }) {
  return <>
    <link rel="cite-as" href={doiUrl(pkg.conceptDoi)} />
    <link rel="license" href={pkg.license.path} />
    <link rel="describedby" href={rawUrl('datapackage.json')} type="application/json" />
    {names.flatMap(name => datasetFiles(name)).map(file => <link key={file.url} rel="item" href={file.url} type={file.format === 'CSV' ? 'text/csv' : 'application/json'} />)}
  </>
}

/** Doefin Research, the creator of every dataset, as a node that names its parent company. */
export function researchNode() {
  // The author node's description is written for articles; a dataset's creator needs only who it is.
  const { description: _articleDescription, ...node } = authorNode(getAuthor('doefin-research'))
  return node
}

export const catalogId = `${site.url}${DATA_CATALOG_PATH}#catalog`
/** The whole package, described on /data; each table names it in isPartOf. */
export const packageId = pageNodeId(DATA_CATALOG_PATH, 'dataset')

/**
 * The repository's generated Dataset markup, linked into this site's graph. Values come
 * from the file unchanged; the site adds only its own identifiers and references, and the
 * date the files were built.
 */
export function DatasetJsonLd({ schemaOrg, path, dateModified }: { schemaOrg: Record<string, unknown>; path: string; dateModified: string }) {
  const partOf = typeof schemaOrg.isPartOf === 'object' && schemaOrg.isPartOf !== null ? schemaOrg.isPartOf : {}
  return <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({
    ...schemaOrg,
    '@id': pageNodeId(path, 'dataset'),
    mainEntityOfPage: `${site.url}${path}`,
    isPartOf: { ...partOf, '@id': packageId },
    includedInDataCatalog: { '@id': catalogId },
    creator: researchNode(),
    publisher: publisherRef,
    dateModified,
  })} />
}
