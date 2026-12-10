import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireRole } from '@/lib/admin'

export const dynamic = 'force-dynamic'

export async function GET(req: Request) {
  const ctx = await requireRole('admin')
  if (!ctx.ok) return ctx.response
  const raw = Number(new URL(req.url).searchParams.get('limit'))
  const limit = Number.isInteger(raw) && raw > 0 ? Math.min(raw, 500) : 100
  const entries = await db.auditLog.findMany({ orderBy: { createdAt: 'desc' }, take: limit })
  return NextResponse.json({ entries })
}
