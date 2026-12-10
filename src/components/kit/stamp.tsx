'use client'

import { useLanguage } from '@/components/language-provider'
import { C } from '@/lib/copy'
import { cn } from '@/lib/utils'

export function Stamp({ land = false, small = false, className }: { land?: boolean; small?: boolean; className?: string }) {
  const { pick } = useLanguage()
  return (
    <span
      role="img"
      aria-label={`${pick(C.stampMain)} — ${pick(C.stampSub)}`}
      className={cn('sk-stamp', land && 'sk-stamp-land', small && 'scale-[0.6] origin-right', className)}
    >
      <span lang="ne" className="sk-stamp-main">{pick(C.stampMain)}</span>
      <span lang="en" className="sk-stamp-sub">{pick(C.stampSub)}</span>
    </span>
  )
}
