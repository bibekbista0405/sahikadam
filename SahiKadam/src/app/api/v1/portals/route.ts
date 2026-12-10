import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export const dynamic = 'force-dynamic'

// GET /api/v1/portals — list all portals.
export async function GET() {
  const portals = await db.governmentPortal.findMany({
    orderBy: { hostname: 'asc' },
    include: { service: { select: { id: true, titleEn: true, titleNe: true } } },
  })
  const out = portals.map((p) => ({
    id: p.id,
    hostname: p.hostname,
    officialUrl: p.officialUrl,
    ownershipSource: p.ownershipSource,
    verificationStatus: p.verificationStatus,
    verifiedBy: p.verifiedBy,
    verifiedAt: p.verifiedAt,
    serviceId: p.serviceId,
    service: p.service,
  }))
  return NextResponse.json({ portals: out })
}
