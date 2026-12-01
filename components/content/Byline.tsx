import Link from '@/components/routing/SiteLink'
import type { EditorialAuthor } from '@/content/editorial-types'

/** A name, linked to the person's team page only when that page exists (content/team-contract.ts). `rel="author"` only for the author. */
export function AuthorName({ author, isAuthor = false }: { author: EditorialAuthor; isAuthor?: boolean }) {
  return author.url?.startsWith('/team/')
    ? <Link href={author.url} rel={isAuthor ? 'author' : undefined} className="font-semibold text-highlight hover:underline">{author.name}</Link>
    : <>{author.name}</>
}

/** "By Matteo Spinosa, Founder and CEO", as one span in the page's own meta line, next to PageDates. */
export function Byline({ author }: { author?: EditorialAuthor }) {
  if (!author) return null
  return <span data-byline>By <AuthorName author={author} isAuthor />{author.jobTitle ? `, ${author.jobTitle}` : ''}</span>
}
