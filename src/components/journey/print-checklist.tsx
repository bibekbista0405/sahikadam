'use client'

import { useLanguage } from '@/components/language-provider'
import { C } from '@/lib/copy'
import { digits } from '@/lib/i18n'
import type { PublicServiceDetail } from '@/lib/services'

// Shown only when printing: a large-print paper checklist with empty boxes to
// tick with a pen at the office. Uses the page language.
export function PrintChecklist({ service: s }: { service: PublicServiceDetail }) {
  const { lang, pick } = useLanguage()
  const en = lang === 'en'
  const kb = s.knowledgeBase
  const t = (a: string, b: string) => (en ? a : b || a)
  const docs = en || kb.requiredDocsNe.length === 0 ? kb.requiredDocsEn : kb.requiredDocsNe
  const steps = en || kb.processStepsNe.length === 0 ? kb.processStepsEn : kb.processStepsNe
  let host = ''
  try {
    host = new URL(s.officialUrl).host
  } catch {
    host = ''
  }

  return (
    <article className="hidden text-black print:block" style={{ fontSize: '14pt', lineHeight: 1.45 }}>
      <header className="border-b-2 border-black pb-3">
        <p style={{ fontSize: '11pt' }}>सहीकदम · SahiKadam</p>
        <h1 style={{ fontSize: '22pt', fontWeight: 800 }}>{t(s.titleEn, s.titleNe)}</h1>
        <p>{t(s.departmentEn, s.departmentNe)}</p>
      </header>

      {docs.length > 0 && (
        <section className="mt-5">
          <h2 style={{ fontSize: '16pt', fontWeight: 700 }}>{pick(C.printDocs)}</h2>
          <ul className="mt-2">
            {docs.map((d, i) => (
              <li key={i} className="flex gap-3 py-1.5" style={{ breakInside: 'avoid' }}>
                <span aria-hidden="true" style={{ display: 'inline-block', width: '16pt', height: '16pt', border: '2px solid #000', flexShrink: 0, marginTop: '2pt' }} />
                <span>
                  <strong>{d.name}</strong>
                  {d.description && <span style={{ display: 'block', fontSize: '12pt' }}>{d.description}</span>}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-5" style={{ breakInside: 'avoid' }}>
        {[
          [C.fees, t(kb.feesEn, kb.feesNe)],
          [C.time, t(kb.processingTimeEn, kb.processingTimeNe)],
        ]
          .filter(([, v]) => v)
          .map(([k, v], i) => (
            <p key={i}>
              <strong>{pick(k as typeof C.fees)}:</strong> {v as string}
            </p>
          ))}
        {host && (
          <p>
            <strong>{pick(C.officialSite)}:</strong> {host}
          </p>
        )}
      </section>

      {steps.length > 0 && (
        <section className="mt-5">
          <h2 style={{ fontSize: '16pt', fontWeight: 700 }}>{pick(C.stepsOnSite)}</h2>
          <ol className="mt-2">
            {steps.map((line, i) => (
              <li key={i} className="py-1" style={{ breakInside: 'avoid' }}>
                {digits(i + 1, lang)}. {line}
              </li>
            ))}
          </ol>
        </section>
      )}

      <section className="mt-6" style={{ breakInside: 'avoid' }}>
        <h2 style={{ fontSize: '16pt', fontWeight: 700 }}>{pick(C.printNotes)}</h2>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{ borderBottom: '1px solid #000', height: '26pt' }} />
        ))}
      </section>

      <p className="mt-6" style={{ fontSize: '10pt' }}>{pick(C.printFooter)}</p>
    </article>
  )
}
