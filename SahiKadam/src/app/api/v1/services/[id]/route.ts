import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export const dynamic = 'force-dynamic'

// GET /api/v1/services/[id] — single service with full knowledge base.
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  const s = await db.service.findUnique({
    where: { id },
    include: { category: true, portals: true },
  })
  if (!s) {
    return NextResponse.json({ error: 'Service not found' }, { status: 404 })
  }

  const parseJson = (raw: string | null) => {
    if (!raw) return null
    try {
      return JSON.parse(raw)
    } catch {
      return null
    }
  }

  return NextResponse.json({
    service: {
      id: s.id,
      titleEn: s.titleEn,
      titleNe: s.titleNe,
      descriptionEn: s.descriptionEn,
      descriptionNe: s.descriptionNe,
      status: s.status,
      departmentEn: s.departmentEn,
      departmentNe: s.departmentNe,
      officialUrl: s.officialUrl,
      verificationStatus: s.verificationStatus,
      lastVerifiedAt: s.lastVerifiedAt,
      category: {
        slug: s.category.slug,
        nameEn: s.category.nameEn,
        nameNe: s.category.nameNe,
      },
      knowledgeBase: {
        requiredDocsEn: parseJson(s.requiredDocsEn),
        requiredDocsNe: parseJson(s.requiredDocsNe),
        eligibilityEn: s.eligibilityEn,
        eligibilityNe: s.eligibilityNe,
        feesEn: s.feesEn,
        feesNe: s.feesNe,
        processStepsEn: parseJson(s.processStepsEn),
        processStepsNe: parseJson(s.processStepsNe),
        processingTimeEn: s.processingTimeEn,
        processingTimeNe: s.processingTimeNe,
      },
      portals: s.portals.map((p) => ({
        id: p.id,
        hostname: p.hostname,
        officialUrl: p.officialUrl,
        verificationStatus: p.verificationStatus,
      })),
    },
  })
}
