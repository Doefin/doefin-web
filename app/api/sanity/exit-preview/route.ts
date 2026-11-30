import { draftMode } from 'next/headers'
// A relative Location keeps the visitor on the host they used. Behind Amplify,
// request.url carries the server's internal address (https://localhost:3000).
export async function GET() {
  ;(await draftMode()).disable()
  return new Response(null, { status: 307, headers: { Location: '/glossary', 'Cache-Control': 'no-store' } })
}
