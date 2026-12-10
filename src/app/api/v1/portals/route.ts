import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export const dynamic = 'force-dynamic'

// GET /api/v1/portals — public registry. Who verified a portal is internal.
export async function GET() {
  const portals = await db.governmentPortal.findMany({
    orderBy: { hostname: 'asc' },
    include: { service: { select: { id: true, titleEn: true, titleNe: true, status: true } } },
  })
  return NextResponse.json({
    portals: portals.map((p) => ({
      id: p.id,
      hostname: p.hostname,
      officialUrl: p.officialUrl,
      verificationStatus: p.verificationStatus,
      verifiedAt: p.verifiedAt,
      service: p.service && p.service.status === 'published'
        ? { id: p.service.id, titleEn: p.service.titleEn, titleNe: p.service.titleNe }
        : null,
    })),
  })
}
