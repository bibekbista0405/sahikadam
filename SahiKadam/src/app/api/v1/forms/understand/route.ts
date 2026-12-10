import { NextResponse } from 'next/server'
import { understandForm, classifyPage } from '@/lib/formEngine'
import type { FormFieldInput } from '@/lib/formEngine'

export const dynamic = 'force-dynamic'

const MAX_FIELDS = 100

// POST /api/v1/forms/understand
// Body: { fields: FormFieldInput[], context?: string }
// Privacy-first: accepts ONLY field metadata (label, kind, required, options).
// NEVER accepts field values.
export async function POST(req: Request) {
  let body: { fields?: unknown; context?: string }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 })
  }
  const fieldsRaw = Array.isArray(body.fields) ? body.fields : []
  if (fieldsRaw.length === 0) {
    return NextResponse.json(
      { error: 'No fields provided.' },
      { status: 400 },
    )
  }
  if (fieldsRaw.length > MAX_FIELDS) {
    return NextResponse.json(
      { error: `Too many fields. Maximum ${MAX_FIELDS} per request.` },
      { status: 400 },
    )
  }

  // Validate and normalize each field — reject anything that carries a value.
  const fields: FormFieldInput[] = []
  for (let i = 0; i < fieldsRaw.length; i++) {
    const f = fieldsRaw[i] as Record<string, unknown>
    if (!f || typeof f !== 'object') continue
    // Privacy guard: never accept "value" on this endpoint.
    if ('value' in f) {
      return NextResponse.json(
        { error: 'Field values are not accepted on this endpoint.' },
        { status: 400 },
      )
    }
    const label = typeof f.label === 'string' ? f.label : ''
    const kind = typeof f.kind === 'string' ? f.kind : 'text'
    const required = Boolean(f.required)
    const disabled = Boolean(f.disabled)
    const options = Array.isArray(f.options)
      ? f.options.filter((o): o is string => typeof o === 'string').slice(0, 30)
      : undefined
    const id = typeof f.id === 'number' ? f.id : i
    fields.push({ id, label, kind, required, disabled, options })
  }

  const result = understandForm(fields)
  const category = classifyPage(fields, body.context || '')

  return NextResponse.json({
    category,
    groups: result.groups,
    fields: result.fields,
    limitations: result.limitations,
  })
}
