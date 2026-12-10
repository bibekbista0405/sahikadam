'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { compileRuleSet, classify } from '@/lib/rules/engine'
import type { RuleDef } from '@/lib/rules/types'
import { GROUP_KEYS, isGroupKey } from '@/lib/rules/types'

export interface FieldRuleRow {
  id: number
  groupKey: string
  labelPatterns: string
  excludePatterns: string
  titleEn: string
  titleNe: string
  explanationEn: string
  explanationNe: string
  exampleEn: string
  exampleNe: string
  checksEn: string
  checksNe: string
  sortOrder: number
}

function lines(json: string): string {
  try {
    const v: unknown = JSON.parse(json)
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string').join('\n') : ''
  } catch {
    return ''
  }
}

function toJson(text: string): string {
  return JSON.stringify(text.split('\n').map((l) => l.trim()).filter(Boolean))
}

function patternError(p: string): string | null {
  if (!p) return null
  try {
    new RegExp(p, 'i')
    return p.length > 500 ? 'Longer than 500 characters; it will be ignored.' : null
  } catch (e) {
    return (e as Error).message
  }
}

function toDef(r: FieldRuleRow): RuleDef {
  return {
    key: isGroupKey(r.groupKey) ? r.groupKey : 'other',
    include: r.groupKey === 'other' ? '' : r.labelPatterns,
    exclude: r.excludePatterns || undefined,
    titleEn: r.titleEn, titleNe: r.titleNe,
    explanationEn: r.explanationEn, explanationNe: r.explanationNe,
    exampleEn: r.exampleEn, exampleNe: r.exampleNe,
    checksEn: [], checksNe: [], order: r.sortOrder,
  }
}

const input = 'w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:border-ink focus:outline-none'

export function RulesEditor({ initial }: { initial: FieldRuleRow[] }) {
  const router = useRouter()
  const [rules, setRules] = useState(initial)
  const [editing, setEditing] = useState<number | null>(null)
  const [draft, setDraft] = useState<FieldRuleRow | null>(null)
  const [status, setStatus] = useState<string | null>(null)
  const [probe, setProbe] = useState('')

  // The tester uses the rules as they would be with the current draft applied.
  const preview = useMemo(() => {
    const list = rules.map((r) => (draft && r.id === draft.id ? draft : r))
    return compileRuleSet({ version: 'preview', source: 'database', rules: list.map(toDef) })
  }, [rules, draft])
  const probeResult = probe.trim() ? classify(probe, 'text', preview) : null

  function start(r: FieldRuleRow) {
    setEditing(r.id)
    setDraft({ ...r, checksEn: lines(r.checksEn), checksNe: lines(r.checksNe) })
    setStatus(null)
  }

  async function save() {
    if (!draft) return
    const incErr = patternError(draft.labelPatterns)
    const excErr = patternError(draft.excludePatterns)
    if (incErr || excErr) {
      setStatus(`Fix the pattern first: ${incErr ?? excErr}`)
      return
    }
    const body = {
      groupKey: draft.groupKey,
      labelPatterns: draft.labelPatterns,
      excludePatterns: draft.excludePatterns,
      titleEn: draft.titleEn, titleNe: draft.titleNe,
      explanationEn: draft.explanationEn, explanationNe: draft.explanationNe,
      exampleEn: draft.exampleEn || null, exampleNe: draft.exampleNe || null,
      checksEn: toJson(draft.checksEn), checksNe: toJson(draft.checksNe),
      sortOrder: draft.sortOrder,
    }
    const res = await fetch(`/api/admin/rules/${draft.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    const data = (await res.json().catch(() => ({}))) as { error?: string }
    if (!res.ok) {
      setStatus(data.error || `Save failed (${res.status}).`)
      return
    }
    setRules((rs) => rs.map((r) => (r.id === draft.id ? { ...draft, checksEn: body.checksEn, checksNe: body.checksNe } : r)).sort((a, b) => a.sortOrder - b.sortOrder))
    setEditing(null)
    setDraft(null)
    setStatus('Saved. The engines pick up the change within 30 seconds.')
    router.refresh()
  }

  const field = (k: keyof FieldRuleRow, label: string, multiline = false, hint?: string) => (
    <label className="block space-y-1">
      <span className="text-sm font-semibold text-brand-ink">{label}</span>
      {multiline ? (
        <textarea className={input} rows={3} value={String(draft![k] ?? '')} onChange={(e) => setDraft({ ...draft!, [k]: e.target.value })} />
      ) : (
        <input className={input} value={String(draft![k] ?? '')} onChange={(e) => setDraft({ ...draft!, [k]: k === 'sortOrder' ? Number(e.target.value) || 0 : e.target.value })} />
      )}
      {hint && <span className="block text-xs text-brand-muted">{hint}</span>}
    </label>
  )

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-extrabold tracking-tight text-brand-ink sm:text-3xl">Field rules</h1>
        <p className="mt-1 max-w-2xl text-sm text-brand-muted">
          These decide how every form field is grouped and explained on the web, in the extension and in the Android app.
          The first rule whose pattern matches the field label wins, in order. Only admins can save changes.
        </p>
      </header>

      <Card>
        <CardContent className="space-y-2 p-4">
          <label htmlFor="probe" className="text-sm font-semibold text-brand-ink">Test a label</label>
          <input id="probe" className={input} placeholder="e.g. Citizenship issue date" value={probe} onChange={(e) => setProbe(e.target.value)} />
          {probeResult && (
            <p className="text-sm text-brand-ink">
              Matches <strong>{probeResult.rule.titleEn}</strong> ({probeResult.key}, {probeResult.matchedBy === 'label' ? 'by label' : 'fallback'})
              {draft ? ' — includes your unsaved edit' : ''}
            </p>
          )}
        </CardContent>
      </Card>

      {status && <p role="status" className="text-sm font-semibold text-brand-ink">{status}</p>}

      {rules.length === 0 && (
        <p className="text-sm text-brand-muted">No rules in the database; the built-in set is in use. Run <code>npm run db:seed</code> to copy it here for editing.</p>
      )}

      <ol className="space-y-3">
        {rules.map((r) => (
          <li key={r.id}>
            <Card>
              <CardContent className="p-4">
                {editing === r.id && draft ? (
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="block space-y-1">
                      <span className="text-sm font-semibold text-brand-ink">Group</span>
                      <select className={input} value={draft.groupKey} onChange={(e) => setDraft({ ...draft, groupKey: e.target.value })}>
                        {GROUP_KEYS.map((k) => <option key={k} value={k}>{k}</option>)}
                      </select>
                    </label>
                    {field('sortOrder', 'Order (lower runs first)')}
                    <div className="sm:col-span-2">{field('labelPatterns', 'Match pattern (regular expression)', false, patternError(draft.labelPatterns) ?? 'Case-insensitive. Separate alternatives with |.')}</div>
                    <div className="sm:col-span-2">{field('excludePatterns', 'Exclude pattern (optional)', false, patternError(draft.excludePatterns) ?? 'A label matching this skips the rule.')}</div>
                    {field('titleEn', 'Title (English)')}
                    {field('titleNe', 'Title (Nepali)')}
                    {field('explanationEn', 'Explanation (English)', true)}
                    {field('explanationNe', 'Explanation (Nepali)', true)}
                    {field('exampleEn', 'Example (English)')}
                    {field('exampleNe', 'Example (Nepali)')}
                    {field('checksEn', 'Checks (English), one per line', true)}
                    {field('checksNe', 'Checks (Nepali), one per line', true)}
                    <div className="flex gap-2 sm:col-span-2">
                      <Button onClick={save} className="min-h-[44px]">Save rule</Button>
                      <Button variant="outline" className="min-h-[44px]" onClick={() => { setEditing(null); setDraft(null) }}>Cancel</Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-bold text-brand-ink">{r.sortOrder}. {r.titleEn} <span className="font-normal text-brand-muted">/ {r.titleNe} · {r.groupKey}</span></p>
                      <p className="mt-1 break-all font-mono text-xs text-brand-muted">{r.groupKey === 'other' ? '(fallback for unmatched fields)' : r.labelPatterns}</p>
                      {r.excludePatterns && <p className="break-all font-mono text-xs text-brand-muted">except: {r.excludePatterns}</p>}
                    </div>
                    <Button variant="outline" className="min-h-[44px]" onClick={() => start(r)} disabled={editing !== null}>Edit</Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </li>
        ))}
      </ol>
    </div>
  )
}
