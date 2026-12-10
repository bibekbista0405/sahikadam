'use client'

import Link from 'next/link'
import { ArrowRight, ExternalLink, FileText, CheckCircle2, Banknote, ListChecks, Clock, Building2, Sparkles, ShieldAlert } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'
import { VerificationBadge } from '@/components/verification-badge'

interface KnowledgeBase {
  requiredDocsEn: Array<{ name: string; description: string }> | null
  requiredDocsNe: Array<{ name: string; description: string }> | null
  eligibilityEn: string
  eligibilityNe: string
  feesEn: string
  feesNe: string
  processStepsEn: string[] | null
  processStepsNe: string[] | null
  processingTimeEn: string
  processingTimeNe: string
}

interface Portal {
  id: number
  hostname: string
  officialUrl: string
  verificationStatus: string
}

interface ServiceDetailData {
  id: string
  titleEn: string
  titleNe: string
  descriptionEn: string
  descriptionNe: string
  status: string
  departmentEn: string
  departmentNe: string
  officialUrl: string
  verificationStatus: string
  lastVerifiedAt: string | null
  category: { slug: string; nameEn: string; nameNe: string }
  knowledgeBase: KnowledgeBase
  portals: Portal[]
}

export function ServiceDetail({ service }: { service: ServiceDetailData }) {
  const { lang, t, pickField } = useLanguage()
  const kb = service.knowledgeBase

  const requiredDocs =
    (lang === 'en' ? kb.requiredDocsEn : kb.requiredDocsNe) || []
  const processSteps =
    (lang === 'en' ? kb.processStepsEn : kb.processStepsNe) || []

  return (
    <article className="flex flex-col gap-6">
      {/* Header */}
      <header className="rounded-2xl border border-brand-line bg-card p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md bg-brand-green-soft px-2.5 py-1 text-xs font-bold text-brand-green-dark">
            {pickField(service.category as unknown as Record<string, unknown>, 'name')}
          </span>
          <VerificationBadge status={service.verificationStatus} />
          <VerificationBadge status={service.status} />
        </div>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-brand-ink sm:text-4xl">
          {pickField(service as unknown as Record<string, unknown>, 'title')}
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-brand-muted sm:text-base">
          {pickField(service as unknown as Record<string, unknown>, 'description')}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-brand-muted">
          <span className="inline-flex items-center gap-1.5">
            <Building2 className="h-4 w-4 text-brand-green" aria-hidden="true" />
            {t('department')}: {pickField(service as unknown as Record<string, unknown>, 'department')}
          </span>
          {kb.processingTimeEn && (
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-brand-green" aria-hidden="true" />
              {t('processingTime')}: {pickField(kb as unknown as Record<string, unknown>, 'processingTime')}
            </span>
          )}
          {service.lastVerifiedAt && (
            <span>
              {lang === 'en' ? 'Last verified' : 'अन्तिम पुष्टि'}:{' '}
              {new Date(service.lastVerifiedAt).toLocaleDateString(lang === 'en' ? 'en-GB' : 'ne-NP')}
            </span>
          )}
        </div>

        {/* Verification notice */}
        <div className="mt-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
          <span>{t('verificationNotice')}</span>
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            href={`/assistant?service=${service.id}`}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-brand-green px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-brand-green-dark"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            {t('prepareWithAssistant')}
          </Link>
          <a
            href={service.officialUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-brand-line bg-background px-5 py-3 text-sm font-bold text-brand-ink transition hover:bg-brand-green-soft"
          >
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
            {t('officialPortal')}
          </a>
        </div>
      </header>

      {/* Knowledge base grid */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Required documents */}
        <section className="rounded-2xl border border-brand-line bg-card p-5 shadow-sm sm:p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold text-brand-ink">
            <FileText className="h-5 w-5 text-brand-green" aria-hidden="true" />
            {t('requiredDocs')}
          </h2>
          {requiredDocs.length === 0 ? (
            <p className="mt-3 text-sm text-brand-muted">
              {lang === 'en' ? 'No document list available yet.' : 'कागजात सूची अझै उपलब्ध छैन।'}
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {requiredDocs.map((doc, i) => (
                <li key={i} className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-green" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-semibold text-brand-ink">{doc.name}</p>
                    <p className="text-xs text-brand-muted">{doc.description}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Eligibility */}
        <section className="rounded-2xl border border-brand-line bg-card p-5 shadow-sm sm:p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold text-brand-ink">
            <CheckCircle2 className="h-5 w-5 text-brand-green" aria-hidden="true" />
            {t('eligibility')}
          </h2>
          <p className="mt-3 text-sm text-brand-ink">
            {pickField(kb as unknown as Record<string, unknown>, 'eligibility')}
          </p>
        </section>

        {/* Fees */}
        <section className="rounded-2xl border border-brand-line bg-card p-5 shadow-sm sm:p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold text-brand-ink">
            <Banknote className="h-5 w-5 text-brand-green" aria-hidden="true" />
            {t('fees')}
          </h2>
          <p className="mt-3 text-sm text-brand-ink">
            {pickField(kb as unknown as Record<string, unknown>, 'fees')}
          </p>
        </section>

        {/* Processing time */}
        <section className="rounded-2xl border border-brand-line bg-card p-5 shadow-sm sm:p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold text-brand-ink">
            <Clock className="h-5 w-5 text-brand-green" aria-hidden="true" />
            {t('processingTime')}
          </h2>
          <p className="mt-3 text-sm text-brand-ink">
            {pickField(kb as unknown as Record<string, unknown>, 'processingTime')}
          </p>
        </section>
      </div>

      {/* Process steps (full width) */}
      <section className="rounded-2xl border border-brand-line bg-card p-5 shadow-sm sm:p-6">
        <h2 className="flex items-center gap-2 text-lg font-bold text-brand-ink">
          <ListChecks className="h-5 w-5 text-brand-green" aria-hidden="true" />
          {t('processSteps')}
        </h2>
        {processSteps.length === 0 ? (
          <p className="mt-3 text-sm text-brand-muted">
            {lang === 'en' ? 'No process steps available yet.' : 'प्रक्रिया चरण अझै उपलब्ध छैन।'}
          </p>
        ) : (
          <ol className="mt-4 space-y-3">
            {processSteps.map((step, i) => (
              <li key={i} className="flex items-start gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-green text-xs font-bold text-white">
                  {i + 1}
                </span>
                <p className="pt-1 text-sm text-brand-ink">{step}</p>
              </li>
            ))}
          </ol>
        )}
      </section>

      {/* Portals */}
      {service.portals.length > 0 && (
        <section className="rounded-2xl border border-brand-line bg-card p-5 shadow-sm sm:p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold text-brand-ink">
            <ExternalLink className="h-5 w-5 text-brand-green" aria-hidden="true" />
            {lang === 'en' ? 'Official portals' : 'आधिकारिक पोर्टलहरू'}
          </h2>
          <ul className="mt-4 space-y-2">
            {service.portals.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-brand-line p-3">
                <div className="flex items-center gap-2 text-sm">
                  <span className="font-semibold text-brand-ink">{p.hostname}</span>
                  <VerificationBadge status={p.verificationStatus} />
                </div>
                <a
                  href={p.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-sm font-bold text-brand-green hover:underline"
                >
                  {lang === 'en' ? 'Open' : 'खोल्नुहोस्'}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  )
}
