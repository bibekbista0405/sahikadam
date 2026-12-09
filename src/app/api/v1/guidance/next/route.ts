import { NextResponse } from 'next/server'
import { getGuidance } from '@/lib/guidanceEngine'
import type { FormFieldInput } from '@/lib/formEngine'

export const dynamic = 'force-dynamic'

const MAX_FIELDS = 100

// POST /api/v1/guidance/next
// Body: { fields: FormFieldInput[] }
// Returns per-field bilingual guidance with examples.
export async function POST(req: Request) {
  let body: { fields?: unknown }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 })
  }
  const fieldsRaw = Array.isArray(body.fields) ? body.fields : []
  if (fieldsRaw.length === 0) {
    return NextResponse.json({ error: 'No fields provided.' }, { status: 400 })
  }
  if (fieldsRaw.length > MAX_FIELDS) {
    return NextResponse.json(
      { error: `Too many fields. Maximum ${MAX_FIELDS} per request.` },
      { status: 400 },
    )
  }

  const fields: FormFieldInput[] = []
  for (let i = 0; i < fieldsRaw.length; i++) {
    const f = fieldsRaw[i] as Record<string, unknown>
    if (!f || typeof f !== 'object') continue
    // Privacy guard.
    if ('value' in f) {
      return NextResponse.json(
        { error: 'Field values are not accepted on this endpoint.' },
        { status: 400 },
      )
    }
    fields.push({
      id: typeof f.id === 'number' ? f.id : i,
      label: typeof f.label === 'string' ? f.label : '',
      kind: typeof f.kind === 'string' ? f.kind : 'text',
      required: Boolean(f.required),
      disabled: Boolean(f.disabled),
      options: Array.isArray(f.options)
        ? f.options.filter((o): o is string => typeof o === 'string').slice(0, 30)
        : undefined,
    })
  }

  const result = getGuidance(fields)
  return NextResponse.json(result)
}
