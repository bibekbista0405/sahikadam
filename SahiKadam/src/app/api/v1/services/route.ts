import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export const dynamic = 'force-dynamic'

// GET /api/v1/services — list all published services with their category.
export async function GET() {
  const services = await db.service.findMany({
    where: { status: 'published' },
    include: { category: true },
    orderBy: { titleEn: 'asc' },
  })
  const out = services.map((s) => ({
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
    categoryId: s.categoryId,
    categorySlug: s.category.slug,
    categoryNameEn: s.category.nameEn,
    categoryNameNe: s.category.nameNe,
    processingTimeEn: s.processingTimeEn,
    processingTimeNe: s.processingTimeNe,
    lastVerifiedAt: s.lastVerifiedAt,
  }))
  return NextResponse.json({ services: out })
}
