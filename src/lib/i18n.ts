// Bilingual text helpers. Language is Nepali ("ne", default) or English ("en").

export type Lang = 'en' | 'ne'

export interface Bilingual {
  en: string
  ne: string
}

export function pick<T extends Bilingual>(text: T, lang: Lang): string {
  return text?.[lang] || text?.en || ''
}

// Writes a number in Devanagari digits for Nepali, Latin digits for English.
export function digits(n: number | string, lang: Lang): string {
  const s = String(n)
  return lang === 'ne' ? s.replace(/[0-9]/g, (d) => '०१२३४५६७८९'[Number(d)]) : s
}
