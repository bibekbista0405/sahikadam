import { NextResponse } from 'next/server'
import { listPublishedServices, listPublishedServiceDetails } from '@/lib/services'

export const dynamic = 'force-dynamic'

// GET /api/v1/services[?expand=kb] — published services. expand=kb includes
// documents, steps, fees and portals (used by the Android offline cache).
export async function GET(req: Request) {
  const expand = new URL(req.url).searchParams.get('expand') === 'kb'
  const services = expand ? await listPublishedServiceDetails() : await listPublishedServices()
  return NextResponse.json({ services })
}
