'use client'

import { createContext, useContext, useEffect, useMemo, useSyncExternalStore, type ReactNode } from 'react'
import type { Lang } from '@/lib/i18n'
import { pick, type Bilingual } from '@/lib/i18n'

interface LanguageContextValue {
  lang: Lang
  setLang: (lang: Lang) => void
  toggle: () => void
  pick: <T extends Bilingual>(b: T) => string
}

const LanguageContext = createContext<LanguageContextValue | null>(null)
const STORAGE_KEY = 'sahikadam-lang'
const listeners = new Set<() => void>()
let current: Lang | null = null

function readLang(): Lang {
  if (current) return current
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    // Nepali is the default; English is one tap away.
    current = stored === 'en' ? 'en' : 'ne'
  } catch {
    current = 'ne'
  }
  return current
}

function writeLang(lang: Lang) {
  current = lang
  try {
    window.localStorage.setItem(STORAGE_KEY, lang)
  } catch {
    // Storage unavailable: the choice lasts for this page view.
  }
  listeners.forEach((l) => l())
}

function subscribe(l: () => void) {
  listeners.add(l)
  return () => listeners.delete(l)
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const lang = useSyncExternalStore(subscribe, readLang, () => 'ne' as Lang)

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  const value = useMemo<LanguageContextValue>(
    () => ({
      lang,
      setLang: writeLang,
      toggle: () => writeLang(lang === 'en' ? 'ne' : 'en'),
      pick: (b) => pick(b, lang),
    }),
    [lang],
  )

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider')
  return ctx
}
