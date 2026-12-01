import { teamWithPages } from '@/content'
import { TeamMemberPage, teamMemberMetadata } from '@/components/v3/team/TeamPages'

export const generateMetadata = teamMemberMetadata
export default TeamMemberPage
export const dynamicParams = true

// Built ahead from Sanity; someone listed later renders on the first visit. An outage only skips the prebuild.
export async function generateStaticParams() {
  try {
    return (await teamWithPages()).map(member => ({ slug: member.slug }))
  } catch {
    return []
  }
}
