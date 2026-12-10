'use client'

import Link from 'next/link'
import { GraduationCap, Globe2, HeartHandshake, Users } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'
import { PageSection, PageShell } from '@/components/kit/page-shell'
import { C } from '@/lib/copy'

export default function AboutPage() {
  const { pick } = useLanguage()
  const who = [
    { Icon: GraduationCap, text: C.aboutWho1 },
    { Icon: HeartHandshake, text: C.aboutWho2 },
    { Icon: Users, text: C.aboutWho3 },
    { Icon: Globe2, text: C.aboutWho4 },
  ]
  return (
    <PageShell title={pick(C.aboutTitle)} lead={pick(C.aboutLead)}>
      <PageSection title={pick(C.aboutWhoTitle)}>
        <ul className="grid gap-4 sm:grid-cols-2">
          {who.map(({ Icon, text }, i) => (
            <li key={i} className="flex gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-wash text-ink" aria-hidden="true">
                <Icon className="h-5 w-5" />
              </span>
              <span className="pt-1.5">{pick(text)}</span>
            </li>
          ))}
        </ul>
      </PageSection>
      <PageSection title={pick(C.aboutHowTitle)}>
        <ul className="space-y-3">
          {[C.aboutHow1, C.aboutHow2, C.aboutHow3].map((line, i) => (
            <li key={i} className="border-l-[3px] border-leaf pl-4">{pick(line)}</li>
          ))}
        </ul>
      </PageSection>
      <PageSection title={pick(C.never)}>
        <ul className="space-y-3">
          {[C.never1, C.never2, C.never3].map((line, i) => (
            <li key={i} className="border-l-[3px] border-stamp pl-4">{pick(line)}</li>
          ))}
        </ul>
      </PageSection>
      <p>
        <Link href="/services" className="inline-flex min-h-12 items-center rounded-lg bg-ink px-5 font-bold text-white hover:bg-ink-deep">
          {pick(C.filesBrowse)}
        </Link>
      </p>
    </PageShell>
  )
}
