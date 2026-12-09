import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAdmin, audit } from '@/lib/admin'

export const dynamic = 'force-dynamic'

// GET /api/admin/portals/[id]
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const ctx = await requireAdmin()
  if (!ctx.ok) return NextResponse.json({ error: 'Unauthorized' }, { status: ctx.status || 401 })
  const id = Number((await params).id)
  if (!Number.isInteger(id)) return NextResponse.json({ error: 'Invalid id' }, { status: 400 })
  const p = await db.governmentPortal.findUnique({ where: { id }, include: { service: true } })
  if (!p) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json({ portal: p })
}

// PUT /api/admin/portals/[id] — also allow marking verified
export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const ctx = await requireAdmin()
  if (!ctx.ok) return NextResponse.json({ error: 'Unauthorized' }, { status: ctx.status || 401 })
  const id = Number((await params).id)
  if (!Number.isInteger(id)) return NextResponse.json({ error: 'Invalid id' }, { status: 400 })
  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 })
  }
  const existing = await db.governmentPortal.findUnique({ where: { id } })
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const data: Record<string, unknown> = {}
  for (const k of ['hostname', 'officialUrl', 'ownershipSource', 'verificationStatus', 'serviceId']) {
    if (k in body) data[k] = body[k]
  }
  if ('hostname' in data) {
    data.hostname = String(data.hostname).trim().toLowerCase().replace(/\.$/, '')
  }
  if ('serviceId' in data) {
    data.serviceId = data.serviceId ? String(data.serviceId) : null
  }
  // Mark as verified.
  if (body.verifiedBy || body.verificationStatus === 'verified') {
    data.verifiedBy = String(body.verifiedBy || ctx.user!.email)
    data.verifiedAt = new Date()
  }

  const updated = await db.governmentPortal.update({ where: { id }, data: data as never })
  await audit(ctx.user!.id, 'update_portal', 'portal', updated.id, `Updated portal ${updated.hostname}`)
  return NextResponse.json({ portal: updated })
}

// DELETE /api/admin/portals/[id]
export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const ctx = await requireAdmin()
  if (!ctx.ok) return NextResponse.json({ error: 'Unauthorized' }, { status: ctx.status || 401 })
  const id = Number((await params).id)
  if (!Number.isInteger(id)) return NextResponse.json({ error: 'Invalid id' }, { status: 400 })
  const existing = await db.governmentPortal.findUnique({ where: { id } })
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  await db.governmentPortal.delete({ where: { id } })
  await audit(ctx.user!.id, 'delete_portal', 'portal', id, `Deleted portal ${existing.hostname}`)
  return NextResponse.json({ ok: true })
}
