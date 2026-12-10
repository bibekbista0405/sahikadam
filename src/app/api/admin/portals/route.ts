import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireRole, audit } from '@/lib/admin'
import { portalCreateSchema, readJson, zodMessage } from '@/lib/adminSchemas'

export const dynamic = 'force-dynamic'

export async function GET() {
  const ctx = await requireRole('editor')
  if (!ctx.ok) return ctx.response
  const portals = await db.governmentPortal.findMany({
    orderBy: { hostname: 'asc' },
    include: { service: { select: { id: true, titleEn: true } } },
  })
  return NextResponse.json({ portals })
}

export async function POST(req: Request) {
  const ctx = await requireRole('editor')
  if (!ctx.ok) return ctx.response
  const parsed = portalCreateSchema.safeParse(await readJson(req))
  if (!parsed.success) return NextResponse.json({ error: zodMessage(parsed.error) }, { status: 400 })
  const d = parsed.data
  if (d.verificationStatus === 'verified' && ctx.user.role !== 'admin') {
    return NextResponse.json({ error: 'Only admins can verify portals.' }, { status: 403 })
  }
  if (await db.governmentPortal.findUnique({ where: { hostname: d.hostname } })) {
    return NextResponse.json({ error: 'This hostname is already registered.' }, { status: 409 })
  }
  if (d.serviceId && !(await db.service.findUnique({ where: { id: d.serviceId } }))) {
    return NextResponse.json({ error: 'Service does not exist.' }, { status: 400 })
  }
  const verified = d.verificationStatus === 'verified'
  const created = await db.governmentPortal.create({
    data: {
      hostname: d.hostname,
      officialUrl: d.officialUrl,
      ownershipSource: d.ownershipSource ?? null,
      verificationStatus: d.verificationStatus,
      serviceId: d.serviceId || null,
      verifiedBy: verified ? ctx.user.email : null,
      verifiedAt: verified ? new Date() : null,
    },
  })
  await audit(ctx.user.id, 'create_portal', 'portal', created.id, `Added portal ${created.hostname}`)
  return NextResponse.json({ portal: created }, { status: 201 })
}
