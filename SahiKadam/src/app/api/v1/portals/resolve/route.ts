import { NextResponse } from 'next/server'
import { resolvePortal } from '@/lib/portalRegistry'

export const dynamic = 'force-dynamic'

// GET /api/v1/portals/resolve?host=example.gov.np
// Resolve a hostname to a known portal. NEVER assumes .gov.np = verified.
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const host = searchParams.get('host') || ''
  if (!host) {
    return NextResponse.json(
      { error: 'Missing "host" query parameter.' },
      { status: 400 },
    )
  }
  const resolved = await resolvePortal(host)
  return NextResponse.json({ host: resolved.hostname, portal: resolved })
}
