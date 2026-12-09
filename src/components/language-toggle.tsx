'use client'

import { Languages } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useLanguage } from '@/components/language-provider'

export function LanguageToggle({ className }: { className?: string }) {
  const { lang, toggle } = useLanguage()
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={toggle}
      aria-label={lang === 'en' ? 'Switch to Nepali' : 'English मा बदल्नुहोस्'}
      className={`min-h-[44px] gap-2 font-semibold ${className ?? ''}`}
    >
      <Languages className="h-4 w-4" aria-hidden="true" />
      <span>{lang === 'en' ? 'नेपाली' : 'English'}</span>
    </Button>
  )
}
