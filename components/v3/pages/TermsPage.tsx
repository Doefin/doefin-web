import { termsOfUse } from '@/content'
import { seo } from '@/lib/seo'
import { ContentPage } from '../ContentPage'
import { LegalText } from '../LegalText'

export const metadata = seo({ title: termsOfUse.title, description: termsOfUse.summary, path: '/terms' })

export default function Page() {
  return <ContentPage title={termsOfUse.title} summary={termsOfUse.summary} eyebrow="Legal" crumbs={[{ name: 'Terms of use', href: '/terms' }]}>
    <LegalText document={termsOfUse} />
  </ContentPage>
}
