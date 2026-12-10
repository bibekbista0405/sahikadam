import { NextResponse } from 'next/server'
import { getGuidance } from '@/lib/guidanceEngine'
import { parseFieldsRequest } from '@/lib/apiFields'
import { loadRuleSet } from '@/lib/rules/load'

export const dynamic = 'force-dynamic'

// POST /api/v1/guidance/next — { fields }. Metadata only.
export async function POST(req: Request) {
  const parsed = await parseFieldsRequest(req, false)
  if (!parsed.ok) return parsed.response
  const { compiled } = await loadRuleSet()
  return NextResponse.json(getGuidance(parsed.fields, compiled))
}
