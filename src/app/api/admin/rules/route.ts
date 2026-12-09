import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAdmin, audit } from '@/lib/admin'

export const dynamic = 'force-dynamic'

// GET /api/admin/rules — list all form field rules + validation rules
export async function GET() {
  const ctx = await requireAdmin()
  if (!ctx.ok) return NextResponse.json({ error: 'Unauthorized' }, { status: ctx.status || 401 })
  const [fieldRules, validationRules] = await Promise.all([
    db.formFieldRule.findMany({ orderBy: { sortOrder: 'asc' } }),
    db.validationRule.findMany({ orderBy: { fieldKey: 'asc' } }),
  ])
  return NextResponse.json({ fieldRules, validationRules })
}

// POST /api/admin/rules — create a form field rule
export async function POST(req: Request) {
  const ctx = await requireAdmin()
  if (!ctx.ok) return NextResponse.json({ error: 'Unauthorized' }, { status: ctx.status || 401 })
  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 })
  }
  const ruleType = String(body.ruleType || 'field') // 'field' or 'validation'
  const str = (k: string, fallback = '') => (typeof body[k] === 'string' ? body[k] : fallback)

  if (ruleType === 'validation') {
    const fieldKey = str('fieldKey')
    if (!fieldKey) return NextResponse.json({ error: 'fieldKey is required.' }, { status: 400 })
    const existing = await db.validationRule.findUnique({ where: { fieldKey } })
    if (existing) return NextResponse.json({ error: 'Validation rule already exists.' }, { status: 409 })
    const created = await db.validationRule.create({
      data: {
        fieldKey,
        pattern: str('pattern'),
        descriptionEn: str('descriptionEn'),
        descriptionNe: str('descriptionNe'),
        errorEn: str('errorEn'),
        errorNe: str('errorNe'),
      },
    })
    await audit(ctx.user!.id, 'create_validation_rule', 'validation_rule', created.id, `Created ${created.fieldKey}`)
    return NextResponse.json({ rule: created }, { status: 201 })
  }

  // Default: form field rule
  const groupKey = str('groupKey')
  if (!groupKey) return NextResponse.json({ error: 'groupKey is required.' }, { status: 400 })
  const created = await db.formFieldRule.create({
    data: {
      groupKey,
      labelPatterns: str('labelPatterns'),
      titleEn: str('titleEn'),
      titleNe: str('titleNe'),
      explanationEn: str('explanationEn'),
      explanationNe: str('explanationNe'),
      exampleEn: body.exampleEn ? String(body.exampleEn) : null,
      exampleNe: body.exampleNe ? String(body.exampleNe) : null,
      checksEn: str('checksEn', '[]'),
      checksNe: str('checksNe', '[]'),
      sortOrder: Number(body.sortOrder || 0),
    },
  })
  await audit(ctx.user!.id, 'create_field_rule', 'field_rule', created.id, `Created rule for ${created.groupKey}`)
  return NextResponse.json({ rule: created }, { status: 201 })
}
