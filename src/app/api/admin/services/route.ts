import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAdmin, audit } from '@/lib/admin'

export const dynamic = 'force-dynamic'

// GET /api/admin/services — list all services (incl. unpublished)
export async function GET() {
  const ctx = await requireAdmin()
  if (!ctx.ok) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: ctx.status || 401 })
  }
  const services = await db.service.findMany({
    include: { category: true },
    orderBy: { titleEn: 'asc' },
  })
  return NextResponse.json({ services })
}

// POST /api/admin/services — create a service
export async function POST(req: Request) {
  const ctx = await requireAdmin()
  if (!ctx.ok) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: ctx.status || 401 })
  }
  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 })
  }
  const id = String(body.id || '').trim()
  if (!id) return NextResponse.json({ error: 'id is required.' }, { status: 400 })
  const existing = await db.service.findUnique({ where: { id } })
  if (existing) return NextResponse.json({ error: 'Service id already exists.' }, { status: 409 })
  const categoryId = Number(body.categoryId)
  if (!Number.isInteger(categoryId)) {
    return NextResponse.json({ error: 'categoryId is required.' }, { status: 400 })
  }
  const str = (k: string, fallback = '') => (typeof body[k] === 'string' ? body[k] : fallback)
  const created = await db.service.create({
    data: {
      id,
      categoryId,
      titleEn: str('titleEn'),
      titleNe: str('titleNe'),
      descriptionEn: str('descriptionEn'),
      descriptionNe: str('descriptionNe'),
      status: str('status', 'published'),
      departmentEn: str('departmentEn'),
      departmentNe: str('departmentNe'),
      officialUrl: str('officialUrl'),
      verificationStatus: str('verificationStatus', 'needs_verification'),
      requiredDocsEn: str('requiredDocsEn', '[]'),
      requiredDocsNe: str('requiredDocsNe', '[]'),
      eligibilityEn: str('eligibilityEn'),
      eligibilityNe: str('eligibilityNe'),
      feesEn: str('feesEn'),
      feesNe: str('feesNe'),
      processStepsEn: str('processStepsEn', '[]'),
      processStepsNe: str('processStepsNe', '[]'),
      processingTimeEn: str('processingTimeEn'),
      processingTimeNe: str('processingTimeNe'),
      lastVerifiedAt: body.lastVerifiedAt ? new Date(String(body.lastVerifiedAt)) : null,
    },
  })
  await audit(ctx.user!.id, 'create_service', 'service', created.id, `Created ${created.titleEn}`)
  return NextResponse.json({ service: created }, { status: 201 })
}
