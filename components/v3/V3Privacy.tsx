import { privacyPolicy } from '@/content'
import { seo } from '@/lib/seo'
import { ContentPage } from './ContentPage'
import { LegalText } from './LegalText'

export const metadata = seo({ title: privacyPolicy.title, description: privacyPolicy.summary, path: '/privacy' })

export default function V3Privacy() {
  return <ContentPage title={privacyPolicy.title} summary={privacyPolicy.summary} eyebrow="Legal" crumbs={[{ name: 'Privacy policy', href: '/privacy' }]}>
    <LegalText document={privacyPolicy} />
  </ContentPage>
}
