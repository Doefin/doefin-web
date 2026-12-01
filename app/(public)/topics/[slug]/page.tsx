import { allHubs } from '@/content/graph'
import { TopicHub, topicHubMetadata } from '@/components/v3/topics/TopicPages'

export const generateMetadata = topicHubMetadata
export default TopicHub
export const dynamicParams = true

// Built ahead; a topic created later in Sanity renders on its first visit.
export async function generateStaticParams() {
  return (await allHubs()).map(hub => ({ slug: hub.slug }))
}
