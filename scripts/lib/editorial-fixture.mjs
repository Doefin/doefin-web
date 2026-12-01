import { toolGuidesFixture } from './tool-guides-fixture.mjs'
import { docsFixture } from './docs-fixture.mjs'
import { editorialMigrationDocuments } from './editorial-migration.mjs'
import { seed, idFor } from './glossary-migration.mjs'
import { researchDocuments } from './research-migration.mjs'
import { aboutAuthorDocuments } from './about-authors-migration.mjs'
import { homeFaqMigrationDocuments } from './home-faq-migration.mjs'
const sections = rows => rows.map(({ id, heading, paragraphs }) => ({ id, heading, paragraphs }))
/** Research, About and homepage FAQ in their query shapes (content/sanity/research.ts,
 * about-authors.ts, home-faq.ts), from the seeds their migrations import. No team profiles:
 * every page that links to a team page treats an empty team as no links. */
export function siteFixture() {
  const { reports, methodology } = researchDocuments()
  const { authors, about } = aboutAuthorDocuments()
  const faq = homeFaqMigrationDocuments(), placement = faq.find(doc => doc._type === 'homeFaqPlacement')
  return {
    research: {
      reports: reports.map(({ _id, _type, slug, title, summary, seoSummary, publishedAt, sections: rows }) => ({ _id, _type, slug: slug.current, title, summary, seoSummary, publishedAt, sections: sections(rows) })),
      methodology: { _id: methodology._id, _type: methodology._type, slug: methodology.slug.current, sections: sections(methodology.sections) },
    },
    about: { _id: about._id, _type: about._type, sections: sections(about.sections), author: authors.find(author => author._id === about.author._ref) ?? null },
    homeFaq: [{ _id: placement._id, _type: placement._type, items: placement.items.map(ref => faq.find(doc => doc._id === ref._ref) ?? null) }],
    team: [],
  }
}
/** Query-shaped fixtures use the actual migration documents, never legacy renderers. */
export function editorialFixture() {
  const { topics, articles } = editorialMigrationDocuments()
  const publicTopics = topics.map(topic => ({ ...topic, slug: topic.slug.current }))
  return { guides:toolGuidesFixture(), docs: docsFixture(), glossary: seed.map(term => ({ _id: idFor(term.slug), ...term })), editorial: {
    topics: publicTopics,
    articles: articles.map(article => ({ ...article, slug: article.slug.current, topics: article.topics.map(ref => publicTopics.find(topic => topic._id === ref._ref)) })),
  }, ...siteFixture() }
}
