import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAdmin } from '@/lib/admin'

export const dynamic = 'force-dynamic'

// GET /api/admin/audit — list audit log entries (newest first)
export async function GET(req: Request) {
  const ctx = await requireAdmin()
  if (!ctx.ok) return NextResponse.json({ error: 'Unauthorized' }, { status: ctx.status || 401 })
  const url = new URL(req.url)
  const limit = Math.min(Number(url.searchParams.get('limit') || 100), 500)
  const entries = await db.auditLog.findMany({
    orderBy: { createdAt: 'desc' },
    take: limit,
  })
  return NextResponse.json({ entries })
}
