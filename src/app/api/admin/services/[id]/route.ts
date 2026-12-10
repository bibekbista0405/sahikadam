import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireRole, audit } from '@/lib/admin'
import { serviceUpdateSchema, readJson, zodMessage } from '@/lib/adminSchemas'

export const dynamic = 'force-dynamic'
type Params = { params: Promise<{ id: string }> }

export async function GET(_req: Request, { params }: Params) {
  const ctx = await requireRole('editor')
  if (!ctx.ok) return ctx.response
  const { id } = await params
  const s = await db.service.findUnique({ where: { id }, include: { category: true, portals: true } })
  if (!s) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json({ service: s })
}

export async function PUT(req: Request, { params }: Params) {
  const ctx = await requireRole('editor')
  if (!ctx.ok) return ctx.response
  const { id } = await params
  const existing = await db.service.findUnique({ where: { id } })
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  const parsed = serviceUpdateSchema.safeParse(await readJson(req))
  if (!parsed.success) return NextResponse.json({ error: zodMessage(parsed.error) }, { status: 400 })
  const data = parsed.data
  const verifying = data.verificationStatus === 'verified' && existing.verificationStatus !== 'verified'
  if (verifying && ctx.user.role !== 'admin') {
    return NextResponse.json({ error: 'Only admins can mark content verified.' }, { status: 403 })
  }
  if (data.categoryId !== undefined && !(await db.serviceCategory.findUnique({ where: { id: data.categoryId } }))) {
    return NextResponse.json({ error: 'Category does not exist.' }, { status: 400 })
  }
  const updated = await db.service.update({
    where: { id },
    data: { ...data, ...(verifying && data.lastVerifiedAt === undefined ? { lastVerifiedAt: new Date() } : {}) },
  })
  await audit(ctx.user.id, 'update_service', 'service', updated.id, `Updated ${updated.titleEn}`)
  return NextResponse.json({ service: updated })
}

export async function DELETE(_req: Request, { params }: Params) {
  const ctx = await requireRole('admin')
  if (!ctx.ok) return ctx.response
  const { id } = await params
  const existing = await db.service.findUnique({ where: { id } })
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  await db.$transaction([
    db.governmentPortal.updateMany({ where: { serviceId: id }, data: { serviceId: null } }),
    db.service.delete({ where: { id } }),
  ])
  await audit(ctx.user.id, 'delete_service', 'service', id, `Deleted ${existing.titleEn}`)
  return NextResponse.json({ ok: true })
}
