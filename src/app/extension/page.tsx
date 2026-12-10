'use client'

import { Smartphone } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'
import { PageSection, PageShell } from '@/components/kit/page-shell'
import { C } from '@/lib/copy'
import { digits } from '@/lib/i18n'

export default function ExtensionPage() {
  const { lang, pick } = useLanguage()
  const steps = [C.extStep1, C.extStep2, C.extStep3, C.extStep4]
  return (
    <PageShell title={pick(C.extTitle)} lead={pick(C.extLead)}>
      <PageSection title={pick(C.extHow)}>
        <ol className="space-y-4">
          {steps.map((s, i) => (
            <li key={i} className="flex gap-4">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-ink font-extrabold text-ink">
                {digits(i + 1, lang)}
              </span>
              <span className="pt-1">{pick(s)}</span>
            </li>
          ))}
        </ol>
      </PageSection>
      <p className="flex gap-3 rounded-xl bg-marigold-soft p-5 text-[1.03rem] text-text">
        <Smartphone className="mt-0.5 h-5 w-5 shrink-0 text-ink" aria-hidden="true" />
        {pick(C.extPhone)}
      </p>
    </PageShell>
  )
}
