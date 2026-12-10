'use client'

import { useLanguage } from '@/components/language-provider'
import { C } from '@/lib/copy'
import { nextTextSize, setTextSize, useTextSize } from '@/lib/textSize'
import { cn } from '@/lib/utils'

const LEVEL = { md: 0, lg: 1, xl: 2 } as const

export function TextSizeToggle({ className }: { className?: string }) {
  const { pick } = useLanguage()
  const size = useTextSize()
  const names = pick(C.textSizeNames).split('|')
  return (
    <button
      type="button"
      onClick={() => setTextSize(nextTextSize(size))}
      aria-label={`${pick(C.textSize)}: ${names[LEVEL[size]]}`}
      title={`${pick(C.textSize)}: ${names[LEVEL[size]]}`}
      className={cn(
        'inline-flex min-h-11 min-w-11 items-center justify-center gap-0.5 rounded-md border border-rule bg-surface px-2.5 font-bold text-ink hover:bg-wash',
        size !== 'md' && 'border-ink bg-wash',
        className,
      )}
    >
      <span lang="ne" className="text-[0.95rem]">अ</span>
      <span className="text-[1.2rem] leading-none">+</span>
      <span className="ml-1 flex gap-0.5" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <span key={i} className={cn('h-1.5 w-1.5 rounded-full', i <= LEVEL[size] ? 'bg-ink' : 'bg-rule')} />
        ))}
      </span>
    </button>
  )
}
