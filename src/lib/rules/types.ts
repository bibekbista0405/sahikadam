export type GroupKey =
  | 'document'
  | 'date'
  | 'identity'
  | 'location'
  | 'contact'
  | 'name'
  | 'service'
  | 'other'

export const GROUP_KEYS: readonly GroupKey[] = [
  'document', 'date', 'identity', 'location', 'contact', 'name', 'service', 'other',
] as const

export function isGroupKey(v: unknown): v is GroupKey {
  return typeof v === 'string' && (GROUP_KEYS as readonly string[]).includes(v)
}

// A rule as stored and transported (JSON-safe). `include`/`exclude` are regex
// sources, matched case-insensitively against "<label> <kind>".
export interface RuleDef {
  key: GroupKey
  include: string
  exclude?: string
  titleEn: string
  titleNe: string
  explanationEn: string
  explanationNe: string
  exampleEn?: string | null
  exampleNe?: string | null
  checksEn: string[]
  checksNe: string[]
  order: number
}

export interface RuleSet {
  version: string
  source: 'database' | 'builtin'
  rules: RuleDef[]
}
