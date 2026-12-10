import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowRight, ExternalLink, FileText, CheckCircle2, Banknote, ListChecks, Clock, Building2, Sparkles } from 'lucide-react'
import { db } from '@/lib/db'
import { ServiceDetail } from '@/components/public/service-detail'

export const dynamic = 'force-dynamic'

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function ServiceDetailPage({ params }: PageProps) {
  const { id } = await params
  const s = await db.service.findUnique({
    where: { id },
    include: { category: true, portals: true },
  })
  if (!s) notFound()

  const parseJson = (raw: string | null) => {
    if (!raw) return null
    try {
      return JSON.parse(raw)
    } catch {
      return null
    }
  }

  const service = {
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
    lastVerifiedAt: s.lastVerifiedAt?.toISOString() ?? null,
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
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:py-12">
      <nav className="mb-4 text-sm text-brand-muted" aria-label="Breadcrumb">
        <Link href="/services" className="hover:text-brand-green-dark">
          Services
        </Link>
        <span className="mx-1.5">/</span>
        <span className="text-brand-ink">{s.titleEn}</span>
      </nav>
      <ServiceDetail service={service} />
    </div>
  )
}
