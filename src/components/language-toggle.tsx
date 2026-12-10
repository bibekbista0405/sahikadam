'use client'

import { useLanguage } from '@/components/language-provider'
import { C } from '@/lib/copy'
import { cn } from '@/lib/utils'

export function LanguageToggle({ className }: { className?: string }) {
  const { lang, toggle, pick } = useLanguage()
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={pick(C.switchLangLabel)}
      lang={lang === 'en' ? 'ne' : 'en'}
      className={cn(
        'inline-flex min-h-11 items-center rounded-md border border-rule bg-surface px-3 text-[0.95rem] font-semibold text-ink hover:bg-wash',
        className,
      )}
    >
      {pick(C.switchLang)}
    </button>
  )
}
