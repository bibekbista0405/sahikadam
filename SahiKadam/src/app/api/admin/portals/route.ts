import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAdmin, audit } from '@/lib/admin'

export const dynamic = 'force-dynamic'

// GET /api/admin/portals
export async function GET() {
  const ctx = await requireAdmin()
  if (!ctx.ok) return NextResponse.json({ error: 'Unauthorized' }, { status: ctx.status || 401 })
  const portals = await db.governmentPortal.findMany({
    orderBy: { hostname: 'asc' },
    include: { service: { select: { id: true, titleEn: true } } },
  })
  return NextResponse.json({ portals })
}

// POST /api/admin/portals
export async function POST(req: Request) {
  const ctx = await requireAdmin()
  if (!ctx.ok) return NextResponse.json({ error: 'Unauthorized' }, { status: ctx.status || 401 })
  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 })
  }
  const hostname = String(body.hostname || '').trim().toLowerCase().replace(/\.$/, '')
  if (!hostname) return NextResponse.json({ error: 'hostname is required.' }, { status: 400 })
  const existing = await db.governmentPortal.findUnique({ where: { hostname } })
  if (existing) return NextResponse.json({ error: 'Portal already exists.' }, { status: 409 })
  const created = await db.governmentPortal.create({
    data: {
      hostname,
      officialUrl: String(body.officialUrl || ''),
      ownershipSource: body.ownershipSource ? String(body.ownershipSource) : null,
      verificationStatus: String(body.verificationStatus || 'needs_verification'),
      serviceId: body.serviceId ? String(body.serviceId) : null,
    },
  })
  await audit(ctx.user!.id, 'create_portal', 'portal', created.id, `Added portal ${created.hostname}`)
  return NextResponse.json({ portal: created }, { status: 201 })
}
