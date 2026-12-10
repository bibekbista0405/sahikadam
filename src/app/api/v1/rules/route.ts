import { NextResponse } from 'next/server'
import { loadRuleSet } from '@/lib/rules/load'

export const dynamic = 'force-dynamic'

// GET /api/v1/rules — the field rule set used by the web engines. The
// extension and the Android app cache it and compare `version`.
export async function GET() {
  const { set } = await loadRuleSet()
  return NextResponse.json(set, { headers: { 'Cache-Control': 'public, max-age=300' } })
}
