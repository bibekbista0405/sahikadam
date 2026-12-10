'use client'

import { useMemo, useRef, useState } from 'react'
import { AlertTriangle, CircleCheck, CircleX, Loader2 } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'
import { C } from '@/lib/copy'
import type { FieldGuidance, GuidanceResult } from '@/lib/guidanceEngine'
import { validateFields, isSensitiveField, type ValidationIssue } from '@/lib/validationEngine'
import { cn } from '@/lib/utils'

const SAMPLES: Record<string, { en: string; ne: string; text: string }> = {
  passport: {
    en: 'Passport',
    ne: 'राहदानी',
    text: 'Full name*\nDate of birth (BS)*\nGender\nCitizenship number*\nEmail address\nMobile number*\nProvince\nDistrict\nMunicipality\nWard number\nUpload passport photo\nUpload citizenship\nApplication type',
  },
  pan: {
    en: 'PAN',
    ne: 'प्यान',
    text: "Full name*\nDate of birth*\nFather's name\nMother's name\nCitizenship number*\nMobile number*\nEmail\nUpload citizenship",
  },
  licence: {
    en: 'Driving licence',
    ne: 'सवारी चालक अनुमतिपत्र',
    text: 'Full name*\nDate of birth*\nCitizenship number*\nBlood group\nMobile number*\nPermanent address\nProvince\nDistrict\nLicence category\nMedical certificate upload',
  },
}
const SAMPLE_FOR_SERVICE: Record<string, string> = { passport: 'passport', pan: 'pan', 'driving-licence': 'licence' }

export interface ParsedField { id: number; label: string; kind: string; required: boolean; disabled: boolean }

export function parseFieldLines(text: string): ParsedField[] {
  return text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 100)
    .map((line, i) => {
      const required = /\*\s*$/.test(line)
      const label = line.replace(/\*+\s*$/, '').trim().slice(0, 200)
      const lc = label.toLowerCase()
      let kind = 'text'
      if (/e-?mail|इमेल/.test(lc)) kind = 'email'
      else if (/phone|mobile|फोन|मोबाइल/.test(lc)) kind = 'tel'
      else if (/\bdate\b|\bdob\b|मिति/.test(lc)) kind = 'date'
      else if (/upload|attach|photo|फोटो|अपलोड/.test(lc)) kind = 'file'
      else if (/province|district|municipality|\bward\b|gender|type|category|प्रदेश|जिल्ला|पालिका|वडा|लिङ्ग/.test(lc)) kind = 'dropdown'
      return { id: i, label, kind, required, disabled: false }
    })
}

export function FormHelper({ initialSample }: { initialSample?: string }) {
  const { lang, pick } = useLanguage()
  const en = lang === 'en'
  const sampleKey = initialSample ? SAMPLE_FOR_SERVICE[initialSample] : undefined
  const [text, setText] = useState(sampleKey ? SAMPLES[sampleKey].text : '')
  const [result, setResult] = useState<{ fields: ParsedField[]; guidance: FieldGuidance[] } | null>(null)
  const [state, setState] = useState<'idle' | 'loading' | 'error' | 'empty'>('idle')
  const resultsRef = useRef<HTMLDivElement>(null)

  async function run() {
    const fields = parseFieldLines(text)
    if (fields.length === 0) {
      setState('empty')
      return
    }
    setState('loading')
    try {
      const res = await fetch('/api/v1/guidance/next', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fields }),
      })
      if (!res.ok) throw new Error(String(res.status))
      const data = (await res.json()) as GuidanceResult
      setResult({ fields, guidance: data.guidance })
      setState('idle')
      requestAnimationFrame(() => resultsRef.current?.focus())
    } catch {
      setState('error')
    }
  }

  const groups = useMemo(() => {
    if (!result) return []
    const order: string[] = []
    const map = new Map<string, FieldGuidance[]>()
    for (const g of result.guidance) {
      if (!map.has(g.groupKey)) {
        map.set(g.groupKey, [])
        order.push(g.groupKey)
      }
      map.get(g.groupKey)!.push(g)
    }
    return order.map((k) => ({ key: k, items: map.get(k)! }))
  }, [result])

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-[2rem] font-extrabold leading-tight text-ink">{pick(C.helperTitle)}</h1>
      <p className="mt-3 max-w-2xl text-[1.02rem] text-slate">{pick(C.helperSub)}</p>

      <div className="mt-7">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <label htmlFor="fields" className="font-semibold text-text">{pick(C.helperFieldsLabel)}</label>
          <div className="flex flex-wrap gap-2 text-[0.9rem]">
            <span className="text-slate">{pick(C.helperExample)}:</span>
            {Object.entries(SAMPLES).map(([k, s]) => (
              <button key={k} type="button" onClick={() => setText(s.text)} className="font-semibold text-link underline underline-offset-4">
                {en ? s.en : s.ne}
              </button>
            ))}
          </div>
        </div>
        <textarea
          id="fields"
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={9}
          spellCheck={false}
          placeholder={'Full name*\nDate of birth*\nMobile number*'}
          className="mt-2 w-full rounded-lg border border-input bg-surface p-3 text-[1rem] leading-relaxed focus:border-ink focus:outline-none"
        />
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={run}
            disabled={state === 'loading'}
            className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-ink px-5 font-bold text-white hover:bg-ink-deep disabled:opacity-70"
          >
            {state === 'loading' && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            {state === 'loading' ? pick(C.helperWorking) : pick(C.helperRun)}
          </button>
          <span aria-live="polite" className="text-[0.95rem]">
            {state === 'error' && <span className="text-stamp">{pick(C.helperError)}</span>}
            {state === 'empty' && <span className="text-slate">{pick(C.helperEmpty)}</span>}
          </span>
        </div>
      </div>

      {result && (
        <div ref={resultsRef} tabIndex={-1} className="mt-12 focus:outline-none" aria-label={`${result.fields.length} ${pick(C.fieldsCount)}`}>
          {groups.map((g) => (
            <section key={g.key} className="sk-file mb-8 p-5" aria-label={en ? g.items[0].titleEn : g.items[0].titleNe}>
              <span className="sk-file-tab">{en ? g.items[0].titleEn : g.items[0].titleNe}</span>
              <p className="text-[0.98rem] text-slate">{en ? g.items[0].whatItMeansEn : g.items[0].whatItMeansNe}</p>
              <ul className="mt-4 divide-y divide-rule">
                {g.items.map((item) => (
                  <FieldRow key={item.id} item={item} field={result.fields.find((f) => f.id === item.id)!} />
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}

const TESTABLE = new Set(['date', 'contact', 'identity', 'name'])

function FieldRow({ item, field }: { item: FieldGuidance; field: ParsedField }) {
  const { lang, pick } = useLanguage()
  const en = lang === 'en'
  const [value, setValue] = useState('')
  const [issues, setIssues] = useState<ValidationIssue[] | null>(null)
  const testable = TESTABLE.has(item.groupKey) && !isSensitiveField(field)
  const example = en ? item.exampleEn : item.exampleNe
  const checks = en ? item.checksEn : item.checksNe
  const inputId = `try-${item.id}`

  function test(v: string) {
    if (!v.trim()) {
      setIssues(null)
      return
    }
    setIssues(validateFields([{ ...field, required: false, value: v }], { allowIdentityNumbers: true }))
  }

  return (
    <li className="py-4">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h3 className="text-[1.08rem] font-bold text-text">{field.label || '—'}</h3>
        {item.required && <span className="text-[0.82rem] font-bold text-stamp">{pick(C.required)}</span>}
      </div>
      {example && (
        <p className="mt-1 text-[0.95rem] text-slate">
          {pick(C.example)}: <span className="text-text">{example}</span>
        </p>
      )}
      {checks.length > 0 && (
        <ul className="mt-2 list-disc space-y-0.5 pl-5 text-[0.95rem] text-text marker:text-slate">
          {checks.map((c, i) => <li key={i}>{c}</li>)}
        </ul>
      )}
      {testable && (
        <div className="mt-3 max-w-md">
          <label htmlFor={inputId} className="text-[0.9rem] font-semibold text-slate">
            {pick(C.helperTry)} <span className="font-normal">({pick(C.helperTryHint)})</span>
          </label>
          <input
            id={inputId}
            value={value}
            autoComplete="off"
            onChange={(e) => {
              setValue(e.target.value)
              if (issues) test(e.target.value)
            }}
            onBlur={() => test(value)}
            className={cn(
              'mt-1 h-11 w-full rounded-lg border bg-surface px-3 focus:border-ink focus:outline-none',
              issues?.some((i) => i.severity === 'error') ? 'border-stamp' : 'border-input',
            )}
          />
          <div aria-live="polite" className="mt-1 text-[0.92rem]">
            {issues?.map((i) => (
              <p key={i.code} className={cn('flex gap-1.5', i.severity === 'error' ? 'text-stamp' : 'text-text')}>
                {i.severity === 'error' ? <CircleX className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> : <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-marigold" aria-hidden="true" />}
                {en ? i.messageEn : i.messageNe}
              </p>
            ))}
            {issues && issues.length === 0 && (
              <p className="flex gap-1.5 text-leaf"><CircleCheck className="mt-0.5 h-4 w-4" aria-hidden="true" />{pick(C.helperLooksFine)}</p>
            )}
          </div>
        </div>
      )}
    </li>
  )
}
