import type { EditorialAuthor } from './editorial-types'
export type V3ResearchSection = { id: string; heading: string; paragraphs: string[] }
export type V3ResearchReport = { slug: string; title: string; summary: string; seoSummary?: string; publishedAt: string; updatedAt?: string; author?: EditorialAuthor; reviewedBy?: EditorialAuthor; sections: V3ResearchSection[] }
export type V3Methodology = { slug: 'difficulty-index'; publishedAt?: string; updatedAt?: string; author?: EditorialAuthor; reviewedBy?: EditorialAuthor; sections: V3ResearchSection[] }
