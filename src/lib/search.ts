// Bilingual, case-insensitive service search over titles, category,
// department and description. All words must match.
export interface Searchable {
  titleEn: string
  titleNe: string
  categoryEn: string
  categoryNe: string
  departmentEn: string
  departmentNe: string
  descriptionEn?: string
  descriptionNe?: string
}

export function matchesQuery(s: Searchable, query: string): boolean {
  const words = query.toLowerCase().normalize('NFC').split(/\s+/).filter(Boolean)
  if (words.length === 0) return true
  const hay = [s.titleEn, s.titleNe, s.categoryEn, s.categoryNe, s.departmentEn, s.departmentNe, s.descriptionEn ?? '', s.descriptionNe ?? '']
    .join(' ')
    .toLowerCase()
    .normalize('NFC')
  return words.every((w) => hay.includes(w))
}
