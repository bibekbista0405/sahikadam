import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAdmin, audit } from '@/lib/admin'

export const dynamic = 'force-dynamic'

type Params = { params: Promise<{ id: string }> }

// PUT /api/admin/rules/[id]?type=field|validation
export async function PUT(req: Request, { params }: Params) {
  const ctx = await requireAdmin()
  if (!ctx.ok) return NextResponse.json({ error: 'Unauthorized' }, { status: ctx.status || 401 })
  const { id } = await params
  const url = new URL(req.url)
  const type = url.searchParams.get('type') === 'validation' ? 'validation' : 'field'
  const idNum = Number(id)
  if (!Number.isInteger(idNum)) return NextResponse.json({ error: 'Invalid id' }, { status: 400 })
  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 })
  }
  const str = (k: string) => (typeof body[k] === 'string' ? body[k] : undefined)

  if (type === 'validation') {
    const existing = await db.validationRule.findUnique({ where: { id: idNum } })
    if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    const data: Record<string, unknown> = {}
    for (const k of ['pattern', 'descriptionEn', 'descriptionNe', 'errorEn', 'errorNe']) {
      const v = str(k)
      if (v !== undefined) data[k] = v
    }
    const updated = await db.validationRule.update({ where: { id: idNum }, data: data as never })
    await audit(ctx.user!.id, 'update_validation_rule', 'validation_rule', updated.id, `Updated ${updated.fieldKey}`)
    return NextResponse.json({ rule: updated })
  }

  const existing = await db.formFieldRule.findUnique({ where: { id: idNum } })
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  const data: Record<string, unknown> = {}
  for (const k of [
    'groupKey', 'labelPatterns', 'titleEn', 'titleNe', 'explanationEn',
    'explanationNe', 'checksEn', 'checksNe',
  ]) {
    const v = str(k)
    if (v !== undefined) data[k] = v
  }
  for (const k of ['exampleEn', 'exampleNe']) {
    if (k in body) data[k] = body[k] === null ? null : String(body[k])
  }
  if ('sortOrder' in body) data.sortOrder = Number(body.sortOrder)
  const updated = await db.formFieldRule.update({ where: { id: idNum }, data: data as never })
  await audit(ctx.user!.id, 'update_field_rule', 'field_rule', updated.id, `Updated ${updated.groupKey}`)
  return NextResponse.json({ rule: updated })
}

export async function DELETE(req: Request, { params }: Params) {
  const ctx = await requireAdmin()
  if (!ctx.ok) return NextResponse.json({ error: 'Unauthorized' }, { status: ctx.status || 401 })
  const { id } = await params
  const url = new URL(req.url)
  const type = url.searchParams.get('type') === 'validation' ? 'validation' : 'field'
  const idNum = Number(id)
  if (!Number.isInteger(idNum)) return NextResponse.json({ error: 'Invalid id' }, { status: 400 })
  if (type === 'validation') {
    const existing = await db.validationRule.findUnique({ where: { id: idNum } })
    if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    await db.validationRule.delete({ where: { id: idNum } })
    await audit(ctx.user!.id, 'delete_validation_rule', 'validation_rule', idNum, `Deleted ${existing.fieldKey}`)
  } else {
    const existing = await db.formFieldRule.findUnique({ where: { id: idNum } })
    if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    await db.formFieldRule.delete({ where: { id: idNum } })
    await audit(ctx.user!.id, 'delete_field_rule', 'field_rule', idNum, `Deleted ${existing.groupKey}`)
  }
  return NextResponse.json({ ok: true })
}
