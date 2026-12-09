import { NextResponse } from 'next/server'
import { validateFields } from '@/lib/validationEngine'
import type { FormFieldInputWithOptionalValue } from '@/lib/validationEngine'

export const dynamic = 'force-dynamic'

const MAX_FIELDS = 100

// POST /api/v1/validate
// Body: { fields: FormFieldInputWithOptionalValue[] }
//
// Privacy-first: the validation engine accepts field VALUES ONLY for non-sensitive
// fields (date, phone, email, names). It MUST NOT accept password, OTP, file,
// citizenship numbers or anything secret. The engine itself rejects sensitive
// fields at runtime; here we also reject obvious attempts up-front.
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

  const fields: FormFieldInputWithOptionalValue[] = []
  for (let i = 0; i < fieldsRaw.length; i++) {
    const f = fieldsRaw[i] as Record<string, unknown>
    if (!f || typeof f !== 'object') continue
    const kind = typeof f.kind === 'string' ? f.kind.toLowerCase() : ''
    const label = typeof f.label === 'string' ? f.label : ''
    // Up-front reject: never accept values for sensitive fields.
    if (
      ['password', 'file', 'otp', 'pin', 'hidden'].includes(kind) ||
      /password|otp|pin|secret/i.test(label)
    ) {
      // Allow the field metadata through, but drop any value the client sent.
      fields.push({
        id: typeof f.id === 'number' ? f.id : i,
        label,
        kind,
        required: Boolean(f.required),
        disabled: Boolean(f.disabled),
        options: Array.isArray(f.options)
          ? f.options.filter((o): o is string => typeof o === 'string').slice(0, 30)
          : undefined,
        // value intentionally omitted
      })
      continue
    }
    fields.push({
      id: typeof f.id === 'number' ? f.id : i,
      label,
      kind,
      required: Boolean(f.required),
      disabled: Boolean(f.disabled),
      options: Array.isArray(f.options)
        ? f.options.filter((o): o is string => typeof o === 'string').slice(0, 30)
        : undefined,
      value: typeof f.value === 'string' ? f.value : '',
    })
  }

  const issues = validateFields(fields)
  return NextResponse.json({ issues })
}
