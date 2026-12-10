'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'
import { ServiceFile, type ServiceFileData } from '@/components/kit/service-file'
import { C } from '@/lib/copy'
import { useFiles } from '@/lib/journey'
import { matchesQuery } from '@/lib/search'

export interface HomeService extends ServiceFileData {
  categorySlug: string
  descriptionEn: string
  descriptionNe: string
}

export function HomeView({ services }: { services: HomeService[] }) {
  const { pick } = useLanguage()
  const files = useFiles()
  const [q, setQ] = useState('')
  const shown = useMemo(() => services.filter((s) => matchesQuery(s, q)), [services, q])
  const inProgress = Object.values(files).sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 3)
  const steps = [
    [C.step1, C.step1Body],
    [C.step2, C.step2Body],
    [C.step3, C.step3Body],
    [C.step4, C.step4Body],
  ] as const

  return (
    <div className="mx-auto max-w-6xl px-4">
      <section className="pb-10 pt-10 sm:pt-16">
        <h1 className="max-w-3xl text-[2.1rem] font-extrabold leading-[1.1] text-ink sm:text-[3rem]">{pick(C.heroTitle)}</h1>
        <p className="mt-4 max-w-2xl text-[1.08rem] text-slate">{pick(C.heroSub)}</p>

        <label htmlFor="home-search" className="sr-only">{pick(C.searchLabel)}</label>
        <div className="relative mt-7 max-w-2xl">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate" aria-hidden="true" />
          <input
            id="home-search"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={pick(C.searchPlaceholder)}
            className="h-14 w-full rounded-lg border-2 border-ink/80 bg-surface pl-12 pr-4 text-[1.1rem] text-text placeholder:text-slate/70 focus:border-ink focus:outline-none focus-visible:outline-3 focus-visible:outline-link"
          />
        </div>

        <div className="mt-8 grid gap-x-5 gap-y-3 sm:grid-cols-2 lg:grid-cols-3" aria-live="polite">
          {shown.map((s) => (
            <ServiceFile key={s.id} s={s} journey={files[s.id]} />
          ))}
        </div>
        {shown.length === 0 && <p className="mt-6 text-slate">{pick(C.noMatch)}</p>}
        <p className="mt-6">
          <Link href="/services" className="font-semibold text-link underline underline-offset-4">{pick(C.allServices)}</Link>
        </p>
      </section>

      {inProgress.length > 0 && (
        <section className="border-t border-rule py-10" aria-labelledby="continue-h">
          <h2 id="continue-h" className="text-[1.45rem] font-bold text-ink">{pick(C.yourFiles)}</h2>
          <div className="mt-4 grid gap-x-5 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
            {inProgress.map((j) => {
              const s = services.find((x) => x.id === j.serviceId)
              if (!s) return null
              return <ServiceFile key={j.serviceId} s={s} journey={j} />
            })}
          </div>
        </section>
      )}

      <section className="border-t border-rule py-12" aria-labelledby="how-h">
        <h2 id="how-h" className="text-[1.45rem] font-bold text-ink">{pick(C.howTitle)}</h2>
        <ol className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(([title, body], i) => (
            <li key={i} className="flex gap-4 lg:flex-col lg:gap-2">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-ink text-[1rem] font-extrabold text-ink">
                {i + 1}
              </span>
              <div>
                <h3 className="text-[1.08rem] font-bold text-text">{pick(title)}</h3>
                <p className="mt-1 text-[0.98rem] text-slate">{pick(body)}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-t border-rule py-12" aria-labelledby="never-h">
        <h2 id="never-h" className="text-[1.45rem] font-bold text-ink">{pick(C.never)}</h2>
        <ul className="mt-4 max-w-2xl space-y-3 text-[1.02rem] text-text">
          {[C.never1, C.never2, C.never3].map((line, i) => (
            <li key={i} className="border-l-[3px] border-stamp pl-4">{pick(line)}</li>
          ))}
        </ul>
      </section>
    </div>
  )
}
