// Smart Guidance Engine: per-field bilingual "what it means", example and
// checks. Accepts only field metadata.
import type { Confidence, FormFieldInput } from '@/lib/formEngine'
import { confidenceFor, normalizeKind } from '@/lib/formEngine'
import { classify, builtinCompiledRuleSet, type CompiledRuleSet } from '@/lib/rules/engine'
import type { GroupKey } from '@/lib/rules/types'

export interface FieldGuidance {
  id: number
  label: string
  groupKey: GroupKey
  titleEn: string
  titleNe: string
  whatItMeansEn: string
  whatItMeansNe: string
  exampleEn?: string
  exampleNe?: string
  checksEn: string[]
  checksNe: string[]
  required: boolean
  confidence: Confidence
}

export interface GuidanceResult {
  guidance: FieldGuidance[]
  nextStepEn: string
  nextStepNe: string
  limitations: string[]
  rulesVersion: string
}

const KIND_EXAMPLES: Partial<Record<string, { en: string; ne: string }>> = {
  email: { en: 'yourname@example.com', ne: 'yourname@example.com' },
  tel: { en: '98XXXXXXXX', ne: '98XXXXXXXX' },
}

export function getGuidance(
  fields: FormFieldInput[],
  rules: CompiledRuleSet = builtinCompiledRuleSet(),
): GuidanceResult {
  const guidance = fields.map((f): FieldGuidance => {
    const kind = normalizeKind(f.kind)
    const c = classify(f.label, kind, rules)
    const label = f.label?.trim() || ''
    const kindExample = KIND_EXAMPLES[kind]
    return {
      id: f.id,
      label,
      groupKey: c.key,
      titleEn: c.rule.titleEn,
      titleNe: c.rule.titleNe,
      whatItMeansEn: c.rule.explanationEn,
      whatItMeansNe: c.rule.explanationNe,
      exampleEn: kindExample?.en ?? c.rule.exampleEn ?? undefined,
      exampleNe: kindExample?.ne ?? c.rule.exampleNe ?? undefined,
      checksEn: c.rule.checksEn,
      checksNe: c.rule.checksNe,
      required: !!f.required,
      confidence: confidenceFor(c.matchedBy, label),
    }
  })

  return {
    guidance,
    nextStepEn: 'Fill in and submit the form on the official government website. SahiKadam never submits for you.',
    nextStepNe: 'फाराम आधिकारिक सरकारी वेबसाइटमै भरेर बुझाउनुहोस्। सहीकदमले तपाईंको सट्टा कहिल्यै बुझाउँदैन।',
    limitations: [
      'This is general guidance, not official approval.',
      'No entered field values are accepted or stored.',
      'Conditional visibility and multi-page flow are not inferred.',
    ],
    rulesVersion: rules.version,
  }
}
