import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireRole, audit } from '@/lib/admin'
import { portalUpdateSchema, readJson, zodMessage } from '@/lib/adminSchemas'

export const dynamic = 'force-dynamic'
type Params = { params: Promise<{ id: string }> }

function parseId(raw: string): number | null {
  const n = Number(raw)
  return Number.isInteger(n) && n > 0 ? n : null
}

export async function GET(_req: Request, { params }: Params) {
  const ctx = await requireRole('editor')
  if (!ctx.ok) return ctx.response
  const id = parseId((await params).id)
  if (!id) return NextResponse.json({ error: 'Invalid id' }, { status: 400 })
  const p = await db.governmentPortal.findUnique({ where: { id }, include: { service: true } })
  if (!p) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json({ portal: p })
}

export async function PUT(req: Request, { params }: Params) {
  const ctx = await requireRole('editor')
  if (!ctx.ok) return ctx.response
  const id = parseId((await params).id)
  if (!id) return NextResponse.json({ error: 'Invalid id' }, { status: 400 })
  const existing = await db.governmentPortal.findUnique({ where: { id } })
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  const parsed = portalUpdateSchema.safeParse(await readJson(req))
  if (!parsed.success) return NextResponse.json({ error: zodMessage(parsed.error) }, { status: 400 })
  const d = parsed.data

  const statusChanging = d.verificationStatus !== undefined && d.verificationStatus !== existing.verificationStatus
  if (statusChanging && ctx.user.role !== 'admin') {
    return NextResponse.json({ error: 'Only admins can change verification status.' }, { status: 403 })
  }
  if (d.hostname && d.hostname !== existing.hostname && (await db.governmentPortal.findUnique({ where: { hostname: d.hostname } }))) {
    return NextResponse.json({ error: 'This hostname is already registered.' }, { status: 409 })
  }
  if (d.serviceId && !(await db.service.findUnique({ where: { id: d.serviceId } }))) {
    return NextResponse.json({ error: 'Service does not exist.' }, { status: 400 })
  }
  // A changed hostname or URL invalidates an earlier verification.
  const identityChanged =
    (d.hostname !== undefined && d.hostname !== existing.hostname) ||
    (d.officialUrl !== undefined && d.officialUrl !== existing.officialUrl)

  const data: Record<string, unknown> = { ...d }
  if ('serviceId' in d) data.serviceId = d.serviceId || null
  if (statusChanging && d.verificationStatus === 'verified') {
    data.verifiedBy = ctx.user.email
    data.verifiedAt = new Date()
  } else if (statusChanging || (identityChanged && existing.verificationStatus === 'verified')) {
    data.verificationStatus = statusChanging ? d.verificationStatus : 'needs_verification'
    data.verifiedBy = null
    data.verifiedAt = null
  }

  const updated = await db.governmentPortal.update({ where: { id }, data })
  await audit(ctx.user.id, 'update_portal', 'portal', updated.id, `Updated portal ${updated.hostname} (${updated.verificationStatus})`)
  return NextResponse.json({ portal: updated })
}

export async function DELETE(_req: Request, { params }: Params) {
  const ctx = await requireRole('admin')
  if (!ctx.ok) return ctx.response
  const id = parseId((await params).id)
  if (!id) return NextResponse.json({ error: 'Invalid id' }, { status: 400 })
  const existing = await db.governmentPortal.findUnique({ where: { id } })
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  await db.governmentPortal.delete({ where: { id } })
  await audit(ctx.user.id, 'delete_portal', 'portal', id, `Deleted portal ${existing.hostname}`)
  return NextResponse.json({ ok: true })
}
