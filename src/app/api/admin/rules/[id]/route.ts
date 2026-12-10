import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireRole, audit } from '@/lib/admin'
import { fieldRuleSchema, validationRuleSchema, readJson, zodMessage } from '@/lib/adminSchemas'
import { invalidateRuleCache } from '@/lib/rules/load'

export const dynamic = 'force-dynamic'
type Params = { params: Promise<{ id: string }> }

function parse(req: Request, raw: string) {
  const n = Number(raw)
  const type = new URL(req.url).searchParams.get('type') === 'validation' ? 'validation' : 'field'
  return { id: Number.isInteger(n) && n > 0 ? n : null, type }
}

export async function PUT(req: Request, { params }: Params) {
  const ctx = await requireRole('admin')
  if (!ctx.ok) return ctx.response
  const { id, type } = parse(req, (await params).id)
  if (!id) return NextResponse.json({ error: 'Invalid id' }, { status: 400 })
  const body = await readJson(req)

  if (type === 'validation') {
    const parsed = validationRuleSchema.omit({ fieldKey: true }).partial().safeParse(body)
    if (!parsed.success) return NextResponse.json({ error: zodMessage(parsed.error) }, { status: 400 })
    if (!(await db.validationRule.findUnique({ where: { id } }))) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    const updated = await db.validationRule.update({ where: { id }, data: parsed.data })
    await audit(ctx.user.id, 'update_validation_rule', 'validation_rule', updated.id, `Updated ${updated.fieldKey}`)
    return NextResponse.json({ rule: updated })
  }

  const parsed = fieldRuleSchema.partial().safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: zodMessage(parsed.error) }, { status: 400 })
  if (!(await db.formFieldRule.findUnique({ where: { id } }))) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  const updated = await db.formFieldRule.update({ where: { id }, data: parsed.data })
  invalidateRuleCache()
  await audit(ctx.user.id, 'update_field_rule', 'field_rule', updated.id, `Updated ${updated.groupKey}`)
  return NextResponse.json({ rule: updated })
}

export async function DELETE(req: Request, { params }: Params) {
  const ctx = await requireRole('admin')
  if (!ctx.ok) return ctx.response
  const { id, type } = parse(req, (await params).id)
  if (!id) return NextResponse.json({ error: 'Invalid id' }, { status: 400 })
  if (type === 'validation') {
    const existing = await db.validationRule.findUnique({ where: { id } })
    if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    await db.validationRule.delete({ where: { id } })
    await audit(ctx.user.id, 'delete_validation_rule', 'validation_rule', id, `Deleted ${existing.fieldKey}`)
  } else {
    const existing = await db.formFieldRule.findUnique({ where: { id } })
    if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    await db.formFieldRule.delete({ where: { id } })
    invalidateRuleCache()
    await audit(ctx.user.id, 'delete_field_rule', 'field_rule', id, `Deleted ${existing.groupKey}`)
  }
  return NextResponse.json({ ok: true })
}
