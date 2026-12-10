'use client'

import { useLanguage } from '@/components/language-provider'
import { PageSection, PageShell } from '@/components/kit/page-shell'
import { C } from '@/lib/copy'

export default function PrivacyPage() {
  const { pick } = useLanguage()
  const sections = [
    [C.privacyTyped, C.privacyTypedBody],
    [C.privacyProgress, C.privacyProgressBody],
    [C.privacyHelper, C.privacyHelperBody],
    [C.privacyApp, C.privacyAppBody],
    [C.privacyNoTrack, C.privacyNoTrackBody],
  ] as const
  return (
    <PageShell title={pick(C.privacyTitle)} lead={pick(C.privacyLead)}>
      {sections.map(([title, body], i) => (
        <PageSection key={i} title={pick(title)}>
          <p>{pick(body)}</p>
        </PageSection>
      ))}
    </PageShell>
  )
}
