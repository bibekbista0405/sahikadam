'use client'

import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'
import { VerificationBadge } from '@/components/verification-badge'

interface FeaturedService {
  id: string
  titleEn: string
  titleNe: string
  descriptionEn: string
  descriptionNe: string
  departmentEn: string
  departmentNe: string
  categoryNameEn: string
  categoryNameNe: string
  verificationStatus: string
  officialUrl: string
  processingTimeEn: string
  processingTimeNe: string
}

export function HomeContent({ featured }: { featured: FeaturedService[] }) {
  const { lang, t, pickField } = useLanguage()
  return (
    <section className="border-b border-brand-line">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-brand-ink sm:text-3xl">
              {lang === 'en' ? 'Popular services' : 'लोकप्रिय सेवाहरू'}
            </h2>
            <p className="mt-2 text-sm text-brand-muted sm:text-base">
              {lang === 'en'
                ? 'Tap a service to see documents, fees, eligibility and steps.'
                : 'कागजात, शुल्क, योग्यता र चरण हेर्न सेवा छान्नुहोस्।'}
            </p>
          </div>
          <Link
            href="/services"
            className="hidden items-center gap-1 text-sm font-bold text-brand-green hover:underline sm:inline-flex"
          >
            {lang === 'en' ? 'View all' : 'सबै हेर्नुहोस्'}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((s) => (
            <Link
              key={s.id}
              href={`/services/${s.id}`}
              className="group flex flex-col rounded-2xl border border-brand-line bg-card p-5 shadow-sm transition hover:border-brand-green/40 hover:shadow-md"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-md bg-brand-green-soft px-2 py-1 text-xs font-bold text-brand-green-dark">
                  {pickField(s as unknown as Record<string, unknown>, 'categoryName')}
                </span>
                <VerificationBadge status={s.verificationStatus} />
              </div>
              <h3 className="mt-3 text-lg font-bold text-brand-ink group-hover:text-brand-green-dark">
                {pickField(s as unknown as Record<string, unknown>, 'title')}
              </h3>
              <p className="mt-1 line-clamp-3 text-sm text-brand-muted">
                {pickField(s as unknown as Record<string, unknown>, 'description')}
              </p>
              <div className="mt-3 flex items-center justify-between gap-2 border-t border-brand-line pt-3 text-xs text-brand-muted">
                <span className="truncate">{pickField(s as unknown as Record<string, unknown>, 'department')}</span>
                <span className="inline-flex items-center gap-1 font-bold text-brand-green">
                  {lang === 'en' ? 'View' : 'हेर्नुहोस्'}
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </span>
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-8 sm:hidden">
          <Link
            href="/services"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-brand-line bg-background px-5 py-3 text-sm font-bold text-brand-ink"
          >
            {lang === 'en' ? 'View all services' : 'सबै सेवा हेर्नुहोस्'}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  )
}
