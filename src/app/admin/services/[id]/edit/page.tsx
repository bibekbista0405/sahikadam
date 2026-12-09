import { notFound } from 'next/navigation'
import { db } from '@/lib/db'
import { ServiceForm } from '@/components/admin/service-form'

export const dynamic = 'force-dynamic'

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function EditServicePage({ params }: PageProps) {
  const { id } = await params
  const [service, categories] = await Promise.all([
    db.service.findUnique({ where: { id }, include: { category: true } }),
    db.serviceCategory.findMany({ orderBy: { displayOrder: 'asc' } }),
  ])
  if (!service) notFound()

  const initial = {
    id: service.id,
    categoryId: service.categoryId,
    titleEn: service.titleEn,
    titleNe: service.titleNe,
    descriptionEn: service.descriptionEn,
    descriptionNe: service.descriptionNe,
    status: service.status,
    departmentEn: service.departmentEn,
    departmentNe: service.departmentNe,
    officialUrl: service.officialUrl,
    verificationStatus: service.verificationStatus,
    requiredDocsEn: service.requiredDocsEn,
    requiredDocsNe: service.requiredDocsNe,
    eligibilityEn: service.eligibilityEn,
    eligibilityNe: service.eligibilityNe,
    feesEn: service.feesEn,
    feesNe: service.feesNe,
    processStepsEn: service.processStepsEn,
    processStepsNe: service.processStepsNe,
    processingTimeEn: service.processingTimeEn,
    processingTimeNe: service.processingTimeNe,
    lastVerifiedAt: service.lastVerifiedAt?.toISOString().slice(0, 10) ?? '',
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-extrabold tracking-tight text-brand-ink sm:text-3xl">Edit service</h1>
        <p className="mt-1 text-sm text-brand-muted">Update the bilingual service knowledge base.</p>
      </header>
      <ServiceForm
        categories={categories.map((c) => ({ id: c.id, nameEn: c.nameEn, nameNe: c.nameNe, slug: c.slug }))}
        mode="edit"
        initial={initial}
      />
    </div>
  )
}
