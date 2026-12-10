'use client'

import { useState } from 'react'
import { AlertTriangle, CircleCheck, CircleX } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'
import { C } from '@/lib/copy'
import { validateFields, type ValidationIssue } from '@/lib/validationEngine'

type Calendar = 'bs' | 'ad'
const EMPTY = { name: '', dob: '', mobile: '', email: '', citizenship: '' }

// Runs the validation engine in the browser. Values are kept in component
// state only and are cleared when the person leaves the page.
export function DetailsCheck() {
  const { lang, pick } = useLanguage()
  const [v, setV] = useState(EMPTY)
  const [cal, setCal] = useState<Calendar>('bs')
  const [issues, setIssues] = useState<ValidationIssue[] | null>(null)
  const [empty, setEmpty] = useState(false)

  const fields = [
    { key: 'name' as const, id: 0, label: 'Full name', kind: 'text', title: C.checkName, auto: 'name' },
    { key: 'dob' as const, id: 1, label: cal === 'bs' ? 'Date of birth (BS)' : 'Date of birth (AD)', kind: 'date', title: C.checkDob, auto: 'off', placeholder: cal === 'bs' ? '2055-04-15' : '1998-07-31' },
    { key: 'mobile' as const, id: 2, label: 'Mobile number', kind: 'tel', title: C.checkMobile, auto: 'tel', placeholder: '98XXXXXXXX' },
    { key: 'email' as const, id: 3, label: 'Email', kind: 'email', title: C.checkEmail, auto: 'email', placeholder: 'yourname@example.com' },
    { key: 'citizenship' as const, id: 4, label: 'Citizenship number', kind: 'text', title: C.checkCitizenship, auto: 'off' },
  ]

  function run() {
    const filled = fields.filter((f) => v[f.key].trim())
    setEmpty(filled.length === 0)
    if (filled.length === 0) {
      setIssues(null)
      return
    }
    setIssues(
      validateFields(
        filled.map((f) => ({ id: f.id, label: f.label, kind: f.kind, required: false, disabled: false, value: v[f.key] })),
        { allowIdentityNumbers: true },
      ),
    )
  }

  const byField = (id: number) => issues?.filter((i) => i.fieldId === id) ?? []

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        run()
      }}
      autoComplete="off"
    >
      <p className="text-[1rem] text-slate">{pick(C.checkIntro)}</p>
      <div className="mt-5 space-y-5">
        {fields.map((f) => {
          const errs = byField(f.id)
          const errId = `chk-${f.key}-err`
          return (
            <div key={f.key}>
              <div className="flex flex-wrap items-end justify-between gap-2">
                <label htmlFor={`chk-${f.key}`} className="font-semibold text-text">{pick(f.title)}</label>
                {f.key === 'dob' && (
                  <div role="radiogroup" aria-label={pick(C.checkCalendar)} className="flex rounded-md border border-rule bg-surface p-0.5 text-[0.88rem] font-semibold">
                    {(['bs', 'ad'] as const).map((c) => (
                      <button
                        key={c}
                        type="button"
                        role="radio"
                        aria-checked={cal === c}
                        onClick={() => {
                          setCal(c)
                          setIssues(null)
                        }}
                        className={cal === c ? 'rounded bg-ink px-3 py-1 text-white' : 'px-3 py-1 text-text'}
                      >
                        {c === 'bs' ? (lang === 'en' ? 'BS' : 'वि.सं.') : (lang === 'en' ? 'AD' : 'ई.सं.')}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <input
                id={`chk-${f.key}`}
                value={v[f.key]}
                onChange={(e) => setV((p) => ({ ...p, [f.key]: e.target.value }))}
                placeholder={f.placeholder}
                autoComplete={f.auto}
                inputMode={f.kind === 'tel' ? 'tel' : f.kind === 'email' ? 'email' : undefined}
                aria-invalid={errs.some((e) => e.severity === 'error') || undefined}
                aria-describedby={errs.length ? errId : undefined}
                className="mt-1.5 h-12 w-full rounded-lg border border-input bg-surface px-3 text-[1.02rem] focus:border-ink focus:outline-none aria-[invalid=true]:border-stamp"
              />
              {errs.length > 0 && (
                <ul id={errId} className="mt-1.5 space-y-1">
                  {errs.map((e) => (
                    <li key={e.code} className={`flex gap-2 text-[0.93rem] ${e.severity === 'error' ? 'text-stamp' : 'text-text'}`}>
                      {e.severity === 'error' ? <CircleX className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> : <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-marigold" aria-hidden="true" />}
                      {lang === 'en' ? e.messageEn : e.messageNe}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )
        })}
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button type="submit" className="min-h-12 rounded-lg border-2 border-ink px-5 font-bold text-ink hover:bg-wash">
          {pick(C.checkButton)}
        </button>
        <button
          type="button"
          onClick={() => {
            setV(EMPTY)
            setIssues(null)
            setEmpty(false)
          }}
          className="font-semibold text-link underline underline-offset-4"
        >
          {pick(C.clear)}
        </button>
      </div>
      <div aria-live="polite" className="mt-4">
        {empty && <p className="text-slate">{pick(C.checkEmptyHint)}</p>}
        {issues && issues.length === 0 && (
          <p className="flex items-center gap-2 font-semibold text-leaf">
            <CircleCheck className="h-5 w-5" aria-hidden="true" />
            {pick(C.checkAllGood)}
          </p>
        )}
      </div>
    </form>
  )
}
