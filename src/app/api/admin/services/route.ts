import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireRole, audit } from '@/lib/admin'
import { serviceCreateSchema, readJson, zodMessage } from '@/lib/adminSchemas'

export const dynamic = 'force-dynamic'

export async function GET() {
  const ctx = await requireRole('editor')
  if (!ctx.ok) return ctx.response
  const services = await db.service.findMany({ include: { category: true }, orderBy: { titleEn: 'asc' } })
  return NextResponse.json({ services })
}

export async function POST(req: Request) {
  const ctx = await requireRole('editor')
  if (!ctx.ok) return ctx.response
  const parsed = serviceCreateSchema.safeParse(await readJson(req))
  if (!parsed.success) return NextResponse.json({ error: zodMessage(parsed.error) }, { status: 400 })
  const data = parsed.data
  if (await db.service.findUnique({ where: { id: data.id } })) {
    return NextResponse.json({ error: 'A service with this id already exists.' }, { status: 409 })
  }
  if (!(await db.serviceCategory.findUnique({ where: { id: data.categoryId } }))) {
    return NextResponse.json({ error: 'Category does not exist.' }, { status: 400 })
  }
  if (data.verificationStatus === 'verified' && ctx.user.role !== 'admin') {
    return NextResponse.json({ error: 'Only admins can mark content verified.' }, { status: 403 })
  }
  const created = await db.service.create({ data: { ...data, lastVerifiedAt: data.lastVerifiedAt ?? null } })
  await audit(ctx.user.id, 'create_service', 'service', created.id, `Created ${created.titleEn}`)
  return NextResponse.json({ service: created }, { status: 201 })
}
