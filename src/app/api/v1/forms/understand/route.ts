import { NextResponse } from 'next/server'
import { understandForm, classifyPage } from '@/lib/formEngine'
import { parseFieldsRequest } from '@/lib/apiFields'
import { loadRuleSet } from '@/lib/rules/load'

export const dynamic = 'force-dynamic'

// POST /api/v1/forms/understand — { fields, context? }. Metadata only.
export async function POST(req: Request) {
  const parsed = await parseFieldsRequest(req, false)
  if (!parsed.ok) return parsed.response
  const { compiled } = await loadRuleSet()
  const context = typeof parsed.body.context === 'string' ? parsed.body.context.slice(0, 2000) : ''
  const result = understandForm(parsed.fields, compiled)
  return NextResponse.json({ category: classifyPage(parsed.fields, context), ...result })
}
