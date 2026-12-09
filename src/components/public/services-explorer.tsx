'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { Search, ArrowRight } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { VerificationBadge } from '@/components/verification-badge'
import { useLanguage } from '@/components/language-provider'

interface ServiceItem {
  id: string
  titleEn: string
  titleNe: string
  descriptionEn: string
  descriptionNe: string
  departmentEn: string
  departmentNe: string
  categoryNameEn: string
  categoryNameNe: string
  categorySlug: string
  verificationStatus: string
  officialUrl: string
  processingTimeEn: string
  processingTimeNe: string
}

interface CategoryItem {
  slug: string
  nameEn: string
  nameNe: string
}

export function ServicesExplorer({
  services,
  categories,
}: {
  services: ServiceItem[]
  categories: CategoryItem[]
}) {
  const { lang, pickField, t } = useLanguage()
  const [query, setQuery] = useState('')
  const [categorySlug, setCategorySlug] = useState<string>('all')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return services.filter((s) => {
      if (categorySlug !== 'all' && s.categorySlug !== categorySlug) return false
      if (!q) return true
      const haystack = `${s.titleEn} ${s.titleNe} ${s.descriptionEn} ${s.descriptionNe} ${s.departmentEn} ${s.departmentNe}`.toLowerCase()
      return haystack.includes(q)
    })
  }, [services, query, categorySlug])

  return (
    <div className="flex flex-col gap-5">
      {/* Search + filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-muted" aria-hidden="true" />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('searchPlaceholder')}
            className="h-11 pl-9"
            aria-label={t('searchPlaceholder')}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCategorySlug('all')}
            className={`min-h-[44px] rounded-lg border px-3 py-2 text-sm font-semibold transition ${
              categorySlug === 'all'
                ? 'border-brand-green bg-brand-green-soft text-brand-green-dark'
                : 'border-brand-line bg-background text-brand-ink hover:bg-brand-green-soft'
            }`}
          >
            {t('allCategories')}
          </button>
          {categories.map((c) => (
            <button
              key={c.slug}
              type="button"
              onClick={() => setCategorySlug(c.slug)}
              className={`min-h-[44px] rounded-lg border px-3 py-2 text-sm font-semibold transition ${
                categorySlug === c.slug
                  ? 'border-brand-green bg-brand-green-soft text-brand-green-dark'
                  : 'border-brand-line bg-background text-brand-ink hover:bg-brand-green-soft'
              }`}
            >
              {pickField(c as unknown as Record<string, unknown>, 'name')}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-brand-line bg-brand-green-soft/20 p-10 text-center">
          <p className="text-sm text-brand-muted">{t('noResults')}</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((s) => (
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
              <p className="mt-1 line-clamp-3 flex-1 text-sm text-brand-muted">
                {pickField(s as unknown as Record<string, unknown>, 'description')}
              </p>
              <div className="mt-3 flex items-center justify-between gap-2 border-t border-brand-line pt-3 text-xs text-brand-muted">
                <span className="truncate">
                  {pickField(s as unknown as Record<string, unknown>, 'department')}
                </span>
                <span className="inline-flex items-center gap-1 font-bold text-brand-green">
                  {lang === 'en' ? 'View' : 'हेर्नुहोस्'}
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
