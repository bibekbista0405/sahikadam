import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireRole, audit } from '@/lib/admin'
import { fieldRuleSchema, validationRuleSchema, readJson, zodMessage } from '@/lib/adminSchemas'
import { invalidateRuleCache } from '@/lib/rules/load'

export const dynamic = 'force-dynamic'

export async function GET() {
  const ctx = await requireRole('editor')
  if (!ctx.ok) return ctx.response
  const [fieldRules, validationRules] = await Promise.all([
    db.formFieldRule.findMany({ orderBy: { sortOrder: 'asc' } }),
    db.validationRule.findMany({ orderBy: { fieldKey: 'asc' } }),
  ])
  return NextResponse.json({ fieldRules, validationRules })
}

export async function POST(req: Request) {
  const ctx = await requireRole('admin')
  if (!ctx.ok) return ctx.response
  const body = await readJson(req)
  const ruleType = (body as { ruleType?: unknown } | null)?.ruleType === 'validation' ? 'validation' : 'field'

  if (ruleType === 'validation') {
    const parsed = validationRuleSchema.safeParse(body)
    if (!parsed.success) return NextResponse.json({ error: zodMessage(parsed.error) }, { status: 400 })
    if (await db.validationRule.findUnique({ where: { fieldKey: parsed.data.fieldKey } })) {
      return NextResponse.json({ error: 'Validation rule already exists.' }, { status: 409 })
    }
    const created = await db.validationRule.create({ data: parsed.data })
    await audit(ctx.user.id, 'create_validation_rule', 'validation_rule', created.id, `Created ${created.fieldKey}`)
    return NextResponse.json({ rule: created }, { status: 201 })
  }

  const parsed = fieldRuleSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: zodMessage(parsed.error) }, { status: 400 })
  const created = await db.formFieldRule.create({
    data: { ...parsed.data, exampleEn: parsed.data.exampleEn ?? null, exampleNe: parsed.data.exampleNe ?? null },
  })
  invalidateRuleCache()
  await audit(ctx.user.id, 'create_field_rule', 'field_rule', created.id, `Created rule for ${created.groupKey}`)
  return NextResponse.json({ rule: created }, { status: 201 })
}
