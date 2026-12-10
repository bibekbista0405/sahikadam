'use client'

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Lang } from '@/lib/i18n'
import { UI, pick, type Bilingual } from '@/lib/i18n'

interface LanguageContextValue {
  lang: Lang
  setLang: (lang: Lang) => void
  toggle: () => void
  // t: pick a UI string by key for the active language.
  t: (key: keyof typeof UI) => string
  // pick: pick the active-language string from any bilingual object.
  pick: <T extends Bilingual>(b: T) => string
  // pickField: pick a property by language suffix from an object.
  pickField: (obj: Record<string, unknown>, base: string) => string
}

const LanguageContext = createContext<LanguageContextValue | null>(null)

const STORAGE_KEY = 'sahikadam-lang'

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>('en')
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY)
      if (stored === 'en' || stored === 'ne') {
        setLangState(stored)
      }
    } catch {
      // localStorage may be unavailable; default to English.
    }
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, lang)
    } catch {
      // ignore
    }
  }, [lang])

  const value = useMemo<LanguageContextValue>(
    () => ({
      lang,
      setLang: setLangState,
      toggle: () => setLangState((p) => (p === 'en' ? 'ne' : 'en')),
      t: (key) => pick(UI[key], lang),
      pick: (b) => pick(b, lang),
      pickField: (obj, base) => {
        const key = base + (lang === 'en' ? 'En' : 'Ne')
        const fallback = base + 'En'
        return (obj[key] as string) || (obj[fallback] as string) || ''
      },
    }),
    [lang, hydrated],
  )

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext)
  if (!ctx) {
    throw new Error('useLanguage must be used within LanguageProvider')
  }
  return ctx
}

// Convenience hook returning the active language and a translator for UI strings.
export function useLang() {
  const { lang, t, pick, pickField, setLang, toggle } = useLanguage()
  return { lang, t, pick, pickField, setLang, toggle }
}
