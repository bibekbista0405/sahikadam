'use client'

import Link from 'next/link'
import { useLanguage } from '@/components/language-provider'
import { Stamp } from '@/components/kit/stamp'
import { CategoryIcon } from '@/components/kit/category-icon'
import { C } from '@/lib/copy'
import type { Journey } from '@/lib/journey'
import { readyCount } from '@/lib/journey'

export interface ServiceFileData {
  id: string
  titleEn: string
  titleNe: string
  categoryEn: string
  categoryNe: string
  categorySlug?: string
  departmentEn: string
  departmentNe: string
}

// A service rendered as a paper file. Progress and the stamp appear once the
// person has started preparing.
export function ServiceFile({ s, journey }: { s: ServiceFileData; journey?: Journey | null }) {
  const { lang, pick } = useLanguage()
  const title = lang === 'en' ? s.titleEn : s.titleNe
  const other = lang === 'en' ? s.titleNe : s.titleEn
  const total = journey?.docTotal ?? 0
  const ready = journey ? Math.min(readyCount(journey), total) : 0
  const complete = !!journey && total > 0 && ready >= total
  return (
    <Link href={`/services/${s.id}`} className="group block focus-visible:outline-none">
      <article className="sk-file h-full p-4 transition-colors group-hover:border-ink group-focus-visible:outline group-focus-visible:outline-3 group-focus-visible:outline-link">
        <span className="sk-file-tab">{lang === 'en' ? s.categoryEn : s.categoryNe}</span>
        <div className="flex items-start gap-3">
          <CategoryIcon slug={s.categorySlug ?? ''} />
          <div className="min-w-0 flex-1">
            <h3 className="text-[1.15rem] font-bold leading-snug text-ink">{title}</h3>
            <p lang={lang === 'en' ? 'ne' : 'en'} className="mt-0.5 text-[0.9rem] text-slate">{other}</p>
          </div>
          {complete && <Stamp small className="-mr-2 -mt-1 shrink-0" />}
        </div>
        <p className="mt-3 text-[0.9rem] text-slate">{lang === 'en' ? s.departmentEn : s.departmentNe}</p>
        {journey && total > 0 && (
          <div className="mt-3">
            <div className="flex justify-between text-[0.82rem] font-semibold text-text">
              <span>{journey.applied ? pick(C.filesApplied) : `${ready} ${pick(C.docsOf)} ${total} ${pick(C.docsReady)}`}</span>
            </div>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
              <div
                className={complete ? 'h-full bg-leaf' : 'h-full bg-marigold'}
                style={{ width: `${Math.min(100, Math.round((ready / total) * 100))}%` }}
              />
            </div>
          </div>
        )}
      </article>
    </Link>
  )
}
