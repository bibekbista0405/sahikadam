'use client'

import Link from 'next/link'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, ExternalLink, Info, Printer } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'
import { VerificationBadge } from '@/components/verification-badge'
import { Stamp } from '@/components/kit/stamp'
import { DetailsCheck } from '@/components/journey/details-check'
import { PrintChecklist } from '@/components/journey/print-checklist'
import { CategoryIcon } from '@/components/kit/category-icon'
import { digits } from '@/lib/i18n'
import { C } from '@/lib/copy'
import { useJourney } from '@/lib/journey'
import type { PublicServiceDetail } from '@/lib/services'
import { cn } from '@/lib/utils'

const STEPS = [C.step1, C.step2, C.step3, C.step4]

function safeHttps(url: string): string | null {
  try {
    const u = new URL(url)
    return u.protocol === 'https:' ? u.toString() : null
  } catch {
    return null
  }
}

export function ServiceJourney({ service: s }: { service: PublicServiceDetail }) {
  const { lang, pick } = useLanguage()
  const en = lang === 'en'
  const kb = s.knowledgeBase
  const docs = en || kb.requiredDocsNe.length === 0 ? kb.requiredDocsEn : kb.requiredDocsNe
  // Ticks are keyed by the English name so they survive a language switch.
  const docKeys = useMemo(() => kb.requiredDocsEn.map((d) => d.name), [kb.requiredDocsEn])
  const steps = en || kb.processStepsNe.length === 0 ? kb.processStepsEn : kb.processStepsNe
  const { journey, ready, toggleDoc, clearDocs, setApplied } = useJourney(
    { id: s.id, titleEn: s.titleEn, titleNe: s.titleNe, categoryEn: s.category.nameEn, categoryNe: s.category.nameNe },
    docKeys,
  )
  const [step, setStep] = useState(0)
  const panelRef = useRef<HTMLDivElement>(null)
  const allReady = docKeys.length > 0 && ready >= docKeys.length
  const [justCompleted, setJustCompleted] = useState(false)
  const prevReady = useRef(ready)
  useEffect(() => {
    if (prevReady.current < docKeys.length && ready >= docKeys.length && docKeys.length > 0) setJustCompleted(true)
    prevReady.current = ready
  }, [ready, docKeys.length])

  const go = (i: number) => {
    setStep(i)
    requestAnimationFrame(() => panelRef.current?.focus({ preventScroll: true }))
    panelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const official = safeHttps(s.officialUrl)
  const t = (a: string, b: string) => (en ? a : b || a)

  return (
    <>
    <PrintChecklist service={s} />
    <div className="mx-auto max-w-6xl px-4 py-8 print:hidden">
      <nav aria-label="Breadcrumb" className="text-[0.92rem] text-slate">
        <Link href="/services" className="underline-offset-4 hover:underline">{pick(C.navServices)}</Link>
        <span aria-hidden="true"> / </span>
        <span className="text-text">{t(s.titleEn, s.titleNe)}</span>
      </nav>

      <header className="sk-file mt-6 p-5 sm:p-7">
        <span className="sk-file-tab">{t(s.category.nameEn, s.category.nameNe)}</span>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 max-w-3xl">
            <CategoryIcon slug={s.category.slug} className="mb-3 h-12 w-12" />
            <h1 className="text-[1.9rem] font-extrabold leading-tight text-ink sm:text-[2.4rem]">{t(s.titleEn, s.titleNe)}</h1>
            <p lang={en ? 'ne' : 'en'} className="mt-1 text-[1.05rem] text-slate">{en ? s.titleNe : s.titleEn}</p>
            <p className="mt-4 text-[1.02rem] text-text">{t(s.descriptionEn, s.descriptionNe)}</p>
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[0.92rem] text-slate">
              <VerificationBadge status={s.verificationStatus} />
              <span>{t(s.departmentEn, s.departmentNe)}</span>
              {s.lastVerifiedAt && (
                <span>{pick(C.lastChecked)}: {new Date(s.lastVerifiedAt).toLocaleDateString(en ? 'en-GB' : 'ne-NP')}</span>
              )}
            </div>
          </div>
          {allReady && <Stamp land={justCompleted} className="mr-2 mt-2" />}
        </div>
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-[15rem_1fr]">
        <ol className="flex gap-1 overflow-x-auto pb-1 lg:sticky lg:top-24 lg:flex-col lg:self-start lg:overflow-visible" aria-label={pick(C.howTitle)}>
          {STEPS.map((label, i) => {
            const done = (i === 1 && allReady) || (i === 3 && journey?.applied)
            return (
              <li key={i} className="shrink-0">
                <button
                  type="button"
                  onClick={() => go(i)}
                  aria-current={step === i ? 'step' : undefined}
                  className={cn(
                    'flex min-h-12 w-full items-center gap-3 rounded-lg px-3 text-left font-semibold',
                    step === i ? 'bg-ink text-white' : 'text-text hover:bg-wash',
                  )}
                >
                  <span
                    className={cn(
                      'flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 text-[0.85rem] font-extrabold',
                      step === i ? 'border-white' : done ? 'border-leaf bg-leaf text-white' : 'border-ink text-ink',
                    )}
                  >
                    {done ? <Check className="h-4 w-4" aria-hidden="true" /> : digits(i + 1, lang)}
                  </span>
                  <span className="whitespace-nowrap">{pick(label)}</span>
                  {i === 1 && docKeys.length > 0 && (
                    <span className={cn('ml-auto text-[0.82rem]', step === i ? 'text-white/80' : 'text-slate')}>
                      {digits(ready, lang)}/{digits(docKeys.length, lang)}
                    </span>
                  )}
                </button>
              </li>
            )
          })}
        </ol>

        <div ref={panelRef} tabIndex={-1} className="min-w-0 scroll-mt-24 focus:outline-none">
          <h2 className="text-[1.5rem] font-bold text-ink">
            {digits(step + 1, lang)}. {pick(STEPS[step])}
          </h2>

          {step === 0 && (
            <div className="mt-5 max-w-2xl">
              {s.verificationStatus !== 'verified' && (
                <p className="mb-5 flex gap-3 rounded-lg bg-marigold-soft p-4 text-[0.98rem] text-text">
                  <Info className="mt-0.5 h-5 w-5 shrink-0 text-ink" aria-hidden="true" />
                  {pick(C.notVerified)}
                </p>
              )}
              <dl className="divide-y divide-rule border-y border-rule">
                {[
                  [C.eligibility, t(kb.eligibilityEn, kb.eligibilityNe)],
                  [C.fees, t(kb.feesEn, kb.feesNe)],
                  [C.time, t(kb.processingTimeEn, kb.processingTimeNe)],
                  [C.department, t(s.departmentEn, s.departmentNe)],
                ]
                  .filter(([, v]) => v)
                  .map(([k, v], i) => (
                    <div key={i} className="grid gap-1 py-4 sm:grid-cols-[11rem_1fr] sm:gap-4">
                      <dt className="font-semibold text-slate">{pick(k as typeof C.fees)}</dt>
                      <dd className="text-text">{v as string}</dd>
                    </div>
                  ))}
              </dl>
              <NextButton onClick={() => go(1)} label={`${pick(C.next)}: ${pick(C.step2)}`} />
            </div>
          )}

          {step === 1 && (
            <div className="mt-5 max-w-2xl">
              {docs.length === 0 ? (
                <p className="text-slate">{pick(C.docsEmpty)}</p>
              ) : (
                <>
                  <p className="text-[1.02rem] font-semibold text-text" aria-live="polite">
                    {allReady ? pick(C.allDocsReady) : en ? `${ready} ${pick(C.docsOf)} ${docKeys.length} ${pick(C.docsReady)}` : `${digits(docKeys.length, lang)} ${pick(C.docsOf)} ${digits(ready, lang)} ${pick(C.docsReady)}`}
                  </p>
                  <ul className="mt-4 space-y-2">
                    {docs.map((d, i) => {
                      const key = docKeys[i] ?? d.name
                      const checked = !!journey?.docs[key]
                      const id = `doc-${i}`
                      return (
                        <li key={key}>
                          <label
                            htmlFor={id}
                            className={cn(
                              'flex cursor-pointer gap-4 rounded-lg border bg-surface p-4',
                              checked ? 'border-leaf' : 'border-rule hover:border-ink',
                            )}
                          >
                            <input id={id} type="checkbox" checked={checked} onChange={() => toggleDoc(key)} className="peer sr-only" />
                            <span
                              aria-hidden="true"
                              className={cn(
                                'mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded border-2 peer-focus-visible:outline peer-focus-visible:outline-3 peer-focus-visible:outline-link',
                                checked ? 'border-leaf bg-leaf text-white' : 'border-ink',
                              )}
                            >
                              {checked && <Check className="h-4 w-4" />}
                            </span>
                            <span>
                              <span className={cn('block font-semibold', checked ? 'text-slate line-through decoration-1' : 'text-text')}>{d.name}</span>
                              {d.description && <span className="mt-0.5 block text-[0.95rem] text-slate">{d.description}</span>}
                            </span>
                          </label>
                        </li>
                      )
                    })}
                  </ul>
                  <div className="mt-4 flex flex-wrap items-center gap-4 text-[0.9rem] text-slate">
                    <span>{pick(C.savedLocally)}</span>
                    <button type="button" onClick={() => window.print()} className="inline-flex min-h-11 items-center gap-2 rounded-lg border-2 border-ink px-4 font-bold text-ink hover:bg-wash">
                      <Printer className="h-4 w-4" aria-hidden="true" />
                      {pick(C.print)}
                    </button>
                    {ready > 0 && (
                      <button type="button" onClick={clearDocs} className="font-semibold text-link underline underline-offset-4">
                        {pick(C.resetList)}
                      </button>
                    )}
                  </div>
                </>
              )}
              <NextButton onClick={() => go(2)} label={`${pick(C.next)}: ${pick(C.step3)}`} />
            </div>
          )}

          {step === 2 && (
            <div className="mt-5 max-w-2xl">
              <DetailsCheck />
              <p className="mt-8 text-[0.98rem] text-slate">
                {pick(C.haveForm)}{' '}
                <Link href={`/assistant?service=${encodeURIComponent(s.id)}`} className="font-semibold text-link underline underline-offset-4">
                  {pick(C.openHelper)}
                </Link>
              </p>
              <NextButton onClick={() => go(3)} label={`${pick(C.next)}: ${pick(C.step4)}`} />
            </div>
          )}

          {step === 3 && (
            <div className="mt-5 max-w-2xl">
              {steps.length > 0 && (
                <>
                  <h3 className="text-[1.1rem] font-bold text-text">{pick(C.stepsOnSite)}</h3>
                  <ol className="mt-3 space-y-3">
                    {steps.map((line, i) => (
                      <li key={i} className="flex gap-3">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-wash text-[0.85rem] font-bold text-ink">{digits(i + 1, lang)}</span>
                        <span className="pt-0.5 text-text">{line}</span>
                      </li>
                    ))}
                  </ol>
                </>
              )}
              {official && (
                <a
                  href={official}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-7 inline-flex min-h-12 items-center gap-2 rounded-lg bg-ink px-5 font-bold text-white hover:bg-ink-deep"
                >
                  {pick(C.openOfficial)}
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              )}
              {official && <p className="mt-2 break-all text-[0.9rem] text-slate">{new URL(official).hostname}</p>}

              {s.portals.length > 0 && (
                <div className="mt-6">
                  <h3 className="text-[1rem] font-bold text-text">{pick(C.knownAddresses)}</h3>
                  <ul className="mt-2 space-y-2">
                    {s.portals.map((p) => (
                      <li key={p.id} className="flex flex-wrap items-center gap-3 text-[0.95rem]">
                        <span className="font-semibold text-text">{p.hostname}</span>
                        <VerificationBadge status={p.verificationStatus} />
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-8 border-t border-rule pt-6">
                {journey?.applied ? (
                  <p className="flex flex-wrap items-center gap-3 text-text">
                    <Check className="h-5 w-5 text-leaf" aria-hidden="true" />
                    {pick(C.appliedDone)}
                    <button type="button" onClick={() => setApplied(false)} className="font-semibold text-link underline underline-offset-4">
                      {pick(C.undo)}
                    </button>
                  </p>
                ) : (
                  <button
                    type="button"
                    onClick={() => setApplied(true)}
                    className="min-h-12 rounded-lg border-2 border-ink px-5 font-bold text-ink hover:bg-wash"
                  >
                    {pick(C.markApplied)}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
    </>
  )
}

function NextButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button type="button" onClick={onClick} className="mt-8 min-h-12 rounded-lg bg-ink px-5 font-bold text-white hover:bg-ink-deep">
      {label}
    </button>
  )
}
