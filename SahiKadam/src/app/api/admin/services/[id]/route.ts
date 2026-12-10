import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAdmin, audit } from '@/lib/admin'

export const dynamic = 'force-dynamic'

// GET /api/admin/services/[id]
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const ctx = await requireAdmin()
  if (!ctx.ok) return NextResponse.json({ error: 'Unauthorized' }, { status: ctx.status || 401 })
  const { id } = await params
  const s = await db.service.findUnique({ where: { id }, include: { category: true, portals: true } })
  if (!s) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json({ service: s })
}

// PUT /api/admin/services/[id]
export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const ctx = await requireAdmin()
  if (!ctx.ok) return NextResponse.json({ error: 'Unauthorized' }, { status: ctx.status || 401 })
  const { id } = await params
  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 })
  }
  const existing = await db.service.findUnique({ where: { id } })
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const data: Record<string, unknown> = {}
  const allowed = [
    'categoryId', 'titleEn', 'titleNe', 'descriptionEn', 'descriptionNe', 'status',
    'departmentEn', 'departmentNe', 'officialUrl', 'verificationStatus',
    'requiredDocsEn', 'requiredDocsNe', 'eligibilityEn', 'eligibilityNe',
    'feesEn', 'feesNe', 'processStepsEn', 'processStepsNe', 'processingTimeEn',
    'processingTimeNe',
  ]
  for (const k of allowed) {
    if (k in body) data[k] = body[k]
  }
  if ('categoryId' in data) data.categoryId = Number(data.categoryId)
  if ('lastVerifiedAt' in body) {
    data.lastVerifiedAt = body.lastVerifiedAt ? new Date(String(body.lastVerifiedAt)) : null
  }

  const updated = await db.service.update({ where: { id }, data: data as never })
  await audit(ctx.user!.id, 'update_service', 'service', updated.id, `Updated ${updated.titleEn}`)
  return NextResponse.json({ service: updated })
}

// DELETE /api/admin/services/[id]
export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const ctx = await requireAdmin()
  if (!ctx.ok) return NextResponse.json({ error: 'Unauthorized' }, { status: ctx.status || 401 })
  const { id } = await params
  const existing = await db.service.findUnique({ where: { id } })
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  // Detach portals first.
  await db.governmentPortal.updateMany({ where: { serviceId: id }, data: { serviceId: null } })
  await db.service.delete({ where: { id } })
  await audit(ctx.user!.id, 'delete_service', 'service', id, `Deleted ${existing.titleEn}`)
  return NextResponse.json({ ok: true })
}
