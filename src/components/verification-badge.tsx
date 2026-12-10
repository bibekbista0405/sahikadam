'use client'

import { BadgeCheck, CircleDashed, CircleX } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'
import { cn } from '@/lib/utils'

const MAP = {
  verified: { en: 'Checked against official source', ne: 'आधिकारिक स्रोतसँग भिडाइएको', cls: 'text-leaf bg-leaf-soft', Icon: BadgeCheck },
  needs_verification: { en: 'Not yet checked', ne: 'अझै नभिडाइएको', cls: 'text-ink bg-marigold-soft', Icon: CircleDashed },
  rejected: { en: 'Marked incorrect', ne: 'गलत भनी चिन्हित', cls: 'text-stamp bg-stamp-soft', Icon: CircleX },
  published: { en: 'Published', ne: 'प्रकाशित', cls: 'text-leaf bg-leaf-soft', Icon: BadgeCheck },
  pilot: { en: 'Pilot', ne: 'पाइलट', cls: 'text-ink bg-wash', Icon: CircleDashed },
  planned: { en: 'Planned', ne: 'योजनामा', cls: 'text-ink bg-wash', Icon: CircleDashed },
  archived: { en: 'Archived', ne: 'संग्रहित', cls: 'text-slate bg-muted', Icon: CircleX },
} as const

export function VerificationBadge({ status, className }: { status: string; className?: string }) {
  const { lang } = useLanguage()
  const e = MAP[status as keyof typeof MAP] ?? MAP.needs_verification
  const Icon = e.Icon
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[0.82rem] font-semibold', e.cls, className)}>
      <Icon className="h-4 w-4" aria-hidden="true" />
      {lang === 'en' ? e.en : e.ne}
    </span>
  )
}
