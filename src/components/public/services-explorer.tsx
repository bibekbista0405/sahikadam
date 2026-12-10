'use client'

import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'
import { ServiceFile } from '@/components/kit/service-file'
import type { HomeService } from '@/components/home/home-view'
import { C } from '@/lib/copy'
import { useFiles } from '@/lib/journey'
import { matchesQuery } from '@/lib/search'
import { cn } from '@/lib/utils'

interface Category { slug: string; nameEn: string; nameNe: string }

export function ServicesExplorer({ services, categories }: { services: HomeService[]; categories: Category[] }) {
  const { lang, pick } = useLanguage()
  const files = useFiles()
  const [q, setQ] = useState('')
  const [cat, setCat] = useState<string | null>(null)
  const shown = useMemo(
    () => services.filter((s) => (!cat || s.categorySlug === cat) && matchesQuery(s, q)),
    [services, q, cat],
  )
  const chip = (active: boolean) =>
    cn(
      'min-h-10 rounded-full border px-4 text-[0.95rem] font-semibold',
      active ? 'border-ink bg-ink text-white' : 'border-rule bg-surface text-text hover:border-ink',
    )

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-[2rem] font-extrabold text-ink">{pick(C.allServices)}</h1>
      <div className="mt-5 flex flex-col gap-4 lg:flex-row lg:items-center">
        <div className="relative w-full lg:max-w-sm">
          <label htmlFor="svc-search" className="sr-only">{pick(C.searchLabel)}</label>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate" aria-hidden="true" />
          <input
            id="svc-search"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={pick(C.searchPlaceholder)}
            className="h-12 w-full rounded-lg border border-input bg-surface pl-11 pr-3 text-[1.02rem] focus:border-ink focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label={lang === 'en' ? 'Filter by category' : 'वर्ग अनुसार छान्नुहोस्'}>
          <button type="button" className={chip(cat === null)} aria-pressed={cat === null} onClick={() => setCat(null)}>
            {lang === 'en' ? 'All' : 'सबै'}
          </button>
          {categories.map((c) => (
            <button key={c.slug} type="button" className={chip(cat === c.slug)} aria-pressed={cat === c.slug} onClick={() => setCat(c.slug)}>
              {lang === 'en' ? c.nameEn : c.nameNe}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-8 grid gap-x-5 gap-y-3 sm:grid-cols-2 lg:grid-cols-3" aria-live="polite">
        {shown.map((s) => (
          <ServiceFile key={s.id} s={s} journey={files[s.id]} />
        ))}
      </div>
      {shown.length === 0 && <p className="mt-8 text-slate">{pick(C.noMatch)}</p>}
    </div>
  )
}
