import { DEFAULT_RULES } from './defaultRules'
import type { GroupKey, RuleDef, RuleSet } from './types'

const MAX_PATTERN_LENGTH = 500

export interface CompiledRule {
  def: RuleDef
  include: RegExp | null
  exclude: RegExp | null
}

export interface CompiledRuleSet {
  version: string
  rules: CompiledRule[]
  fallback: RuleDef
}

function compile(source: string | undefined): RegExp | null {
  if (!source || source.length > MAX_PATTERN_LENGTH) return null
  for (const flags of ['iu', 'i']) {
    try {
      return new RegExp(source, flags)
    } catch {
      // Try the next flag set; legacy patterns may use escapes that 'u' rejects.
    }
  }
  return null
}

export function stableVersion(rules: RuleDef[]): string {
  const text = JSON.stringify(rules)
  let h = 0x811c9dc5
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return (h >>> 0).toString(16).padStart(8, '0')
}

export const BUILTIN_RULESET: RuleSet = {
  version: stableVersion(DEFAULT_RULES),
  source: 'builtin',
  rules: DEFAULT_RULES,
}

export function compileRuleSet(set: RuleSet): CompiledRuleSet {
  const sorted = [...set.rules].sort((a, b) => a.order - b.order)
  const fallback =
    sorted.find((r) => r.key === 'other') ?? DEFAULT_RULES.find((r) => r.key === 'other')!
  const rules = sorted
    .filter((r) => r.key !== 'other')
    .map((def) => ({ def, include: compile(def.include), exclude: compile(def.exclude) }))
    .filter((r) => r.include !== null)
  return { version: set.version, rules, fallback }
}

let builtinCompiled: CompiledRuleSet | null = null
export function builtinCompiledRuleSet(): CompiledRuleSet {
  builtinCompiled ??= compileRuleSet(BUILTIN_RULESET)
  return builtinCompiled
}

const KIND_FALLBACK: Record<string, GroupKey> = {
  email: 'contact',
  tel: 'contact',
  date: 'date',
  file: 'document',
}

export interface Classification {
  key: GroupKey
  rule: RuleDef
  matchedBy: 'label' | 'kind' | 'none'
}

export function classify(
  label: string,
  kind: string,
  set: CompiledRuleSet = builtinCompiledRuleSet(),
): Classification {
  const text = String(label || '').replace(/\s+/g, ' ').trim()
  if (text) {
    for (const r of set.rules) {
      if (r.include!.test(text) && !(r.exclude && r.exclude.test(text))) {
        return { key: r.def.key, rule: r.def, matchedBy: 'label' }
      }
    }
  }
  const byKind = KIND_FALLBACK[String(kind || '').toLowerCase()]
  if (byKind) {
    const rule = set.rules.find((r) => r.def.key === byKind)?.def
    if (rule) return { key: byKind, rule, matchedBy: 'kind' }
  }
  return { key: 'other', rule: set.fallback, matchedBy: 'none' }
}
