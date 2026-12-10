import { db } from '@/lib/db'
import { RulesEditor, type FieldRuleRow } from '@/components/admin/rules-editor'

export const dynamic = 'force-dynamic'

export default async function AdminRulesPage() {
  const rows = await db.formFieldRule.findMany({ orderBy: { sortOrder: 'asc' } })
  const rules: FieldRuleRow[] = rows.map((r) => ({
    id: r.id,
    groupKey: r.groupKey,
    labelPatterns: r.labelPatterns,
    excludePatterns: r.excludePatterns,
    titleEn: r.titleEn,
    titleNe: r.titleNe,
    explanationEn: r.explanationEn,
    explanationNe: r.explanationNe,
    exampleEn: r.exampleEn ?? '',
    exampleNe: r.exampleNe ?? '',
    checksEn: r.checksEn,
    checksNe: r.checksNe,
    sortOrder: r.sortOrder,
  }))
  return <RulesEditor initial={rules} />
}
