import { db } from '@/lib/db'
import { BUILTIN_RULESET, compileRuleSet, stableVersion, type CompiledRuleSet } from './engine'
import { isGroupKey, type RuleDef, type RuleSet } from './types'

const CACHE_MS = 30_000
let cached: { at: number; set: RuleSet; compiled: CompiledRuleSet } | null = null

function parseList(raw: string): string[] {
  try {
    const v: unknown = JSON.parse(raw)
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []
  } catch {
    return []
  }
}

async function readFromDatabase(): Promise<RuleSet | null> {
  const rows = await db.formFieldRule.findMany({ orderBy: { sortOrder: 'asc' } })
  const rules: RuleDef[] = rows
    .filter((r) => isGroupKey(r.groupKey))
    .map((r) => ({
      key: r.groupKey as RuleDef['key'],
      include: r.groupKey === 'other' ? '' : r.labelPatterns,
      exclude: r.excludePatterns || undefined,
      titleEn: r.titleEn,
      titleNe: r.titleNe,
      explanationEn: r.explanationEn,
      explanationNe: r.explanationNe,
      exampleEn: r.exampleEn,
      exampleNe: r.exampleNe,
      checksEn: parseList(r.checksEn),
      checksNe: parseList(r.checksNe),
      order: r.sortOrder,
    }))
  if (rules.length === 0) return null
  return { version: stableVersion(rules), source: 'database', rules }
}

// Admin-edited rules from the database, falling back to the built-in set when
// the table is empty or unreadable.
export async function loadRuleSet(): Promise<{ set: RuleSet; compiled: CompiledRuleSet }> {
  if (cached && Date.now() - cached.at < CACHE_MS) return cached
  let set: RuleSet = BUILTIN_RULESET
  try {
    set = (await readFromDatabase()) ?? BUILTIN_RULESET
  } catch (e) {
    console.error('[rules] database read failed, using built-in rules', e)
  }
  cached = { at: Date.now(), set, compiled: compileRuleSet(set) }
  return cached
}

export function invalidateRuleCache() {
  cached = null
}
