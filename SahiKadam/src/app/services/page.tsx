import { db } from '@/lib/db'
import { ServicesExplorer } from '@/components/public/services-explorer'

export const dynamic = 'force-dynamic'

export default async function ServicesPage() {
  const [services, categories] = await Promise.all([
    db.service.findMany({
      where: { status: 'published' },
      include: { category: true },
      orderBy: [{ titleEn: 'asc' }],
    }),
    db.serviceCategory.findMany({ orderBy: { displayOrder: 'asc' } }),
  ])

  const data = services.map((s) => ({
    id: s.id,
    titleEn: s.titleEn,
    titleNe: s.titleNe,
    descriptionEn: s.descriptionEn,
    descriptionNe: s.descriptionNe,
    departmentEn: s.departmentEn,
    departmentNe: s.departmentNe,
    categoryNameEn: s.category.nameEn,
    categoryNameNe: s.category.nameNe,
    categorySlug: s.category.slug,
    verificationStatus: s.verificationStatus,
    officialUrl: s.officialUrl,
    processingTimeEn: s.processingTimeEn,
    processingTimeNe: s.processingTimeNe,
  }))

  const cats = categories.map((c) => ({
    slug: c.slug,
    nameEn: c.nameEn,
    nameNe: c.nameNe,
  }))

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:py-12">
      <header className="mb-6">
        <h1 className="text-3xl font-extrabold tracking-tight text-brand-ink sm:text-4xl">
          Government services directory
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-brand-muted sm:text-base">
          Browse Nepal government services. Each entry shows required documents, eligibility,
          fees, process steps and processing time — in Nepali and English.
        </p>
      </header>
      <ServicesExplorer services={data} categories={cats} />
    </div>
  )
}
