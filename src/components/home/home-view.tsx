'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { Bike, Briefcase, Cake, HeartHandshake, Plane, Search, type LucideIcon } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'
import { ServiceFile, type ServiceFileData } from '@/components/kit/service-file'
import { HeroArt } from '@/components/home/hero-art'
import { C } from '@/lib/copy'
import { digits, type Bilingual } from '@/lib/i18n'
import { useFiles } from '@/lib/journey'
import { matchesQuery } from '@/lib/search'
import { setTextSize, useTextSize } from '@/lib/textSize'
import { cn } from '@/lib/utils'

export interface HomeService extends ServiceFileData {
  categorySlug: string
  descriptionEn: string
  descriptionNe: string
}

interface Moment {
  key: string
  label: Bilingual
  tip: Bilingual
  Icon: LucideIcon
  serviceIds: string[]
  largeText?: boolean
}

// Each moment points at service ids from the database; ids that are not
// published are simply not shown.
const MOMENTS: Moment[] = [
  { key: '16', label: C.m16, tip: C.m16Tip, Icon: Cake, serviceIds: ['citizenship-certificate', 'national-id'] },
  { key: 'abroad', label: C.mAbroad, tip: C.mAbroadTip, Icon: Plane, serviceIds: ['passport', 'citizenship-certificate'] },
  { key: 'ride', label: C.mRide, tip: C.mRideTip, Icon: Bike, serviceIds: ['driving-licence'] },
  { key: 'job', label: C.mJob, tip: C.mJobTip, Icon: Briefcase, serviceIds: ['pan-registration', 'national-id'] },
  { key: 'family', label: C.mFamily, tip: C.mFamilyTip, Icon: HeartHandshake, serviceIds: ['national-id', 'citizenship-certificate', 'passport'], largeText: true },
]

export function HomeView({ services }: { services: HomeService[] }) {
  const { lang, pick } = useLanguage()
  const files = useFiles()
  const textSize = useTextSize()
  const [q, setQ] = useState('')
  const [moment, setMoment] = useState<string | null>(null)
  const shown = useMemo(() => services.filter((s) => matchesQuery(s, q)), [services, q])
  const inProgress = Object.values(files).sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 3)
  const active = MOMENTS.find((m) => m.key === moment) ?? null
  const momentServices = active
    ? active.serviceIds.map((id) => services.find((s) => s.id === id)).filter((s): s is HomeService => !!s)
    : []
  const steps = [
    [C.step1, C.step1Body],
    [C.step2, C.step2Body],
    [C.step3, C.step3Body],
    [C.step4, C.step4Body],
  ] as const

  return (
    <div>
      <section className="relative overflow-hidden border-b border-rule bg-surface">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 pb-10 pt-8 sm:pt-12 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-marigold-soft px-3 py-1 text-[0.9rem] font-semibold text-ink">
              <span className="h-2 w-2 rounded-full bg-stamp" aria-hidden="true" />
              {pick(C.heroKicker)}
            </p>
            <h1 className="mt-4 text-[2.15rem] font-extrabold leading-[1.12] text-ink sm:text-[3.1rem]">{pick(C.heroTitle2)}</h1>
            <p className="mt-4 max-w-xl text-[1.08rem] text-slate">{pick(C.heroSub2)}</p>

            <label htmlFor="home-search" className="sr-only">{pick(C.searchLabel)}</label>
            <div className="relative mt-7 max-w-xl">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate" aria-hidden="true" />
              <input
                id="home-search"
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={pick(C.searchPlaceholder)}
                className="h-14 w-full rounded-xl border-2 border-ink bg-surface pl-12 pr-4 text-[1.1rem] text-text shadow-[0_3px_0_0_var(--color-ink)] placeholder:text-slate/70 focus:outline-none focus-visible:outline-3 focus-visible:outline-link"
              />
            </div>
          </div>
          <HeroArt className="mx-auto hidden w-full max-w-[420px] sm:block" />
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4">
        <section className="py-10" aria-labelledby="services-h">
          <h2 id="services-h" className="sr-only">{pick(C.allServices)}</h2>
          <div className="grid gap-x-5 gap-y-3 sm:grid-cols-2 lg:grid-cols-3" aria-live="polite">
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
                return s ? <ServiceFile key={j.serviceId} s={s} journey={j} /> : null
              })}
            </div>
          </section>
        )}

        <section className="border-t border-rule py-10" aria-labelledby="moments-h">
          <h2 id="moments-h" className="text-[1.6rem] font-extrabold text-ink">{pick(C.momentsTitle)}</h2>
          <p className="mt-1 text-slate">{pick(C.momentsSub)}</p>
          <div className="mt-5 flex flex-wrap gap-2.5" role="group" aria-label={pick(C.momentsTitle)}>
            {MOMENTS.map((m) => {
              const on = moment === m.key
              return (
                <button
                  key={m.key}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setMoment(on ? null : m.key)}
                  className={cn(
                    'inline-flex min-h-12 items-center gap-2.5 rounded-full border-2 px-4 text-[1rem] font-semibold transition-colors',
                    on ? 'border-ink bg-ink text-white' : 'border-rule bg-surface text-text hover:border-ink',
                  )}
                >
                  <m.Icon className="h-5 w-5" aria-hidden="true" />
                  {pick(m.label)}
                </button>
              )
            })}
          </div>
          <div aria-live="polite">
            {active && (
              <div className="mt-6 rounded-xl border-l-4 border-marigold bg-surface p-5">
                <p className="text-[1.05rem] font-semibold text-text">{pick(active.tip)}</p>
                {active.largeText && textSize === 'md' && (
                  <button type="button" onClick={() => setTextSize('lg')} className="mt-3 min-h-11 rounded-lg border-2 border-ink px-4 font-bold text-ink hover:bg-wash">
                    {pick(C.biggerText)}
                  </button>
                )}
                {momentServices.length > 0 ? (
                  <div className="mt-5 grid gap-x-5 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
                    {momentServices.map((s) => <ServiceFile key={s.id} s={s} journey={files[s.id]} />)}
                  </div>
                ) : (
                  <p className="mt-3 text-slate">{pick(C.noServicesYet)}</p>
                )}
              </div>
            )}
          </div>
        </section>

        <section className="my-4 grid items-center gap-6 rounded-2xl bg-ink p-6 text-white sm:p-8 md:grid-cols-[1fr_auto]" aria-labelledby="elder-h">
          <div>
            <h2 id="elder-h" className="text-[1.45rem] font-extrabold">{pick(C.elderTitle)}</h2>
            <p className="mt-2 max-w-2xl text-[1.05rem] text-white/85">{pick(C.elderBody)}</p>
          </div>
          <button
            type="button"
            onClick={() => setTextSize(textSize === 'md' ? 'lg' : 'md')}
            className="inline-flex min-h-14 items-center gap-3 rounded-xl bg-white px-5 text-[1.05rem] font-bold text-ink hover:bg-marigold-soft"
          >
            <span lang="ne" className="text-[1.5rem] leading-none">अ+</span>
            {textSize === 'md' ? pick(C.biggerText) : pick(C.normalText)}
          </button>
        </section>

        <section className="py-12" aria-labelledby="how-h">
          <h2 id="how-h" className="text-[1.45rem] font-bold text-ink">{pick(C.howTitle)}</h2>
          <ol className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map(([title, body], i) => (
              <li key={i} className="flex gap-4 lg:flex-col lg:gap-2">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-ink text-[1.05rem] font-extrabold text-ink">
                  {digits(i + 1, lang)}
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
    </div>
  )
}
