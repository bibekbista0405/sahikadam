// Form Understanding Engine. Accepts only field metadata (label, kind,
// required, options); field values are never accepted here.
import { classify, builtinCompiledRuleSet, type CompiledRuleSet } from '@/lib/rules/engine'
import { GROUP_KEYS, type GroupKey } from '@/lib/rules/types'

export type { GroupKey } from '@/lib/rules/types'

export type FieldKind =
  | 'text' | 'email' | 'tel' | 'date' | 'dropdown' | 'textarea' | 'number'
  | 'checkbox' | 'radio' | 'url' | 'file' | 'long text' | 'unknown'

export type Confidence = 'high' | 'medium' | 'low'

export interface FormFieldInput {
  id: number
  label: string
  kind: string
  required: boolean
  disabled: boolean
  options?: string[]
}

export interface UnderstoodField extends FormFieldInput {
  groupKey: GroupKey
  groupTitleEn: string
  groupTitleNe: string
  explanationEn: string
  explanationNe: string
  confidence: Confidence
}

export interface FieldGroup {
  key: GroupKey
  titleEn: string
  titleNe: string
  fieldIds: number[]
}

export interface UnderstandResult {
  groups: FieldGroup[]
  fields: UnderstoodField[]
  limitations: string[]
  rulesVersion: string
}

export const MAX_FIELDS = 100

const LIMITATIONS = [
  'Conditional visibility and multi-page flow are not inferred.',
  'No entered field values are accepted or stored.',
  'Field grouping is based on label and kind, not the underlying schema.',
]

export function normalizeKind(kind: string): FieldKind {
  const k = String(kind || '').toLowerCase().trim()
  if (k === 'long text') return 'long text'
  if (['select', 'dropdown', 'combobox'].includes(k)) return 'dropdown'
  if (['textarea', 'multiline'].includes(k)) return 'textarea'
  if (['tel', 'phone', 'mobile'].includes(k)) return 'tel'
  if (['email', 'mail'].includes(k)) return 'email'
  if (['date', 'datetime', 'datetime-local'].includes(k)) return 'date'
  if (['number', 'numeric'].includes(k)) return 'number'
  if (['url', 'website'].includes(k)) return 'url'
  if (k === 'file') return 'file'
  if (k === 'checkbox') return 'checkbox'
  if (k === 'radio') return 'radio'
  if (['text', 'string', 'input', 'search'].includes(k)) return 'text'
  return 'unknown'
}

export function classifyField(label: string, kind: string, rules?: CompiledRuleSet): GroupKey {
  return classify(label, normalizeKind(kind), rules).key
}

export function confidenceFor(matchedBy: 'label' | 'kind' | 'none', label: string): Confidence {
  if (matchedBy === 'label') return 'high'
  if (matchedBy === 'kind') return 'medium'
  return label.trim() ? 'medium' : 'low'
}

export function understandForm(
  fields: FormFieldInput[],
  rules: CompiledRuleSet = builtinCompiledRuleSet(),
): UnderstandResult {
  const understood: UnderstoodField[] = fields.slice(0, MAX_FIELDS).map((f) => {
    const c = classify(f.label, normalizeKind(f.kind), rules)
    return {
      ...f,
      groupKey: c.key,
      groupTitleEn: c.rule.titleEn,
      groupTitleNe: c.rule.titleNe,
      explanationEn: c.rule.explanationEn,
      explanationNe: c.rule.explanationNe,
      confidence: confidenceFor(c.matchedBy, f.label || ''),
    }
  })

  const groups: FieldGroup[] = GROUP_KEYS.map((key) => {
    const members = understood.filter((f) => f.groupKey === key)
    return {
      key,
      titleEn: members[0]?.groupTitleEn ?? '',
      titleNe: members[0]?.groupTitleNe ?? '',
      fieldIds: members.map((f) => f.id),
    }
  }).filter((g) => g.fieldIds.length > 0)

  return { groups, fields: understood, limitations: LIMITATIONS, rulesVersion: rules.version }
}

// Service category slugs match ServiceCategory.slug in the database.
const PAGE_RULES: ReadonlyArray<readonly [string, RegExp]> = [
  ['passport', /passport|राहदानी/iu],
  ['identity', /national\s?id|identity\s?card|राष्ट्रिय\s?परिचय/iu],
  ['citizenship', /citizenship|नागरिकता/iu],
  ['transport', /licen[cs]e|driving|सवारी|चालक/iu],
  ['tax', /\bpan\b|\btax\b|\bvat\b|करदाता|स्थायी\s?लेखा/iu],
  ['education', /school|college|university|exam|शिक्षा|विद्यार्थी|परीक्षा/iu],
  ['business', /company|business|firm|industry|कम्पनी|व्यवसाय|उद्योग/iu],
  ['land', /\bland\b|property|plot|जग्गा|कित्ता|मालपोत/iu],
  ['social', /social\s?security|allowance|सामाजिक\s?सुरक्षा|भत्ता/iu],
  ['labour', /labou?r|employment|foreign employment|श्रम|रोजगार/iu],
]

export function classifyPage(fields: FormFieldInput[], contextText = ''): string {
  const words = fields.map((f) => f.label).join(' ') + ' ' + String(contextText || '')
  for (const [cat, pattern] of PAGE_RULES) if (pattern.test(words)) return cat
  return 'general'
}
