import { NextResponse } from 'next/server'
import { validateFields } from '@/lib/validationEngine'
import { parseFieldsRequest } from '@/lib/apiFields'

export const dynamic = 'force-dynamic'

// POST /api/v1/validate — for clients that cannot run the engine locally.
// Sensitive and identity-number fields are ignored. The web app validates in
// the browser and never calls this.
export async function POST(req: Request) {
  const parsed = await parseFieldsRequest(req, true)
  if (!parsed.ok) return parsed.response
  return NextResponse.json({ issues: validateFields(parsed.fields, { allowIdentityNumbers: false }) })
}
