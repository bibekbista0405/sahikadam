import { NextResponse } from 'next/server'
import type { FormFieldInput } from '@/lib/formEngine'
import { MAX_FIELDS } from '@/lib/formEngine'

const MAX_LABEL = 200
const MAX_OPTIONS = 30

type Parsed<T> = { ok: true; fields: T[]; body: Record<string, unknown> } | { ok: false; response: NextResponse }

function bad(error: string) {
  return { ok: false as const, response: NextResponse.json({ error }, { status: 400 }) }
}

// Parses { fields: [...] } and normalizes each entry. With allowValues=false,
// any "value" key rejects the whole request so clients cannot send values by
// mistake.
export async function parseFieldsRequest(req: Request, allowValues: false): Promise<Parsed<FormFieldInput>>
export async function parseFieldsRequest(req: Request, allowValues: true): Promise<Parsed<FormFieldInput & { value?: string }>>
export async function parseFieldsRequest(req: Request, allowValues: boolean): Promise<Parsed<FormFieldInput & { value?: string }>> {
  let body: unknown
  try {
    body = await req.json()
  } catch {
    return bad('Request body must be JSON.')
  }
  if (!body || typeof body !== 'object') return bad('Request body must be an object.')
  const raw = (body as { fields?: unknown }).fields
  if (!Array.isArray(raw) || raw.length === 0) return bad('Send at least one field in "fields".')
  if (raw.length > MAX_FIELDS) return bad(`Send at most ${MAX_FIELDS} fields per request.`)

  const fields: Array<FormFieldInput & { value?: string }> = []
  for (let i = 0; i < raw.length; i++) {
    const f = raw[i] as Record<string, unknown>
    if (!f || typeof f !== 'object') continue
    if (!allowValues && 'value' in f) return bad('Field values are not accepted on this endpoint.')
    const entry: FormFieldInput & { value?: string } = {
      id: typeof f.id === 'number' && Number.isFinite(f.id) ? f.id : i,
      label: typeof f.label === 'string' ? f.label.slice(0, MAX_LABEL) : '',
      kind: typeof f.kind === 'string' ? f.kind.slice(0, 30) : 'text',
      required: f.required === true,
      disabled: f.disabled === true,
      options: Array.isArray(f.options)
        ? f.options.filter((o): o is string => typeof o === 'string').slice(0, MAX_OPTIONS).map((o) => o.slice(0, MAX_LABEL))
        : undefined,
    }
    if (allowValues && typeof f.value === 'string') entry.value = f.value.slice(0, 500)
    fields.push(entry)
  }
  return { ok: true, fields, body: body as Record<string, unknown> }
}
