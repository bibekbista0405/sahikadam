'use client'

import { useEffect, useMemo, useState } from 'react'
import { Loader2, ListTree, Sparkles, ShieldCheck, ClipboardCheck, AlertTriangle, Info } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { useLanguage } from '@/components/language-provider'

// Build a deterministic id per field line, preserving order.
function parseFields(text: string) {
  return text
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((label, i) => {
      const required = label.endsWith('*')
      const clean = label.replace(/\*+$/, '').trim()
      // Heuristic kind detection.
      let kind = 'text'
      const lc = clean.toLowerCase()
      if (/email|इमेल/.test(lc)) kind = 'email'
      else if (/phone|mobile|सम्पर्क|फोन|मोबाइल/.test(lc)) kind = 'tel'
      else if (/date|birth|मिति|जन्म/.test(lc)) kind = 'date'
      else if (/upload|photo|document|कागजात|फोटो|अपलोड/.test(lc)) kind = 'file'
      else if (/province|district|municipality|ward|जिल्ला|प्रदेश|पालिका|वडा|type|category|gender/.test(lc)) kind = 'dropdown'
      return { id: i + 1, label: clean, kind, required, disabled: false }
    })
}

interface UnderstandResponse {
  category: string
  groups: Array<{ key: string; titleEn: string; titleNe: string; fieldIds: number[] }>
  fields: Array<{
    id: number
    label: string
    kind: string
    required: boolean
    disabled: boolean
    groupKey: string
    groupTitleEn: string
    groupTitleNe: string
    explanationEn: string
    explanationNe: string
    confidence: string
  }>
  limitations: string[]
}

interface GuidanceItem {
  id: number
  titleEn: string
  titleNe: string
  whatItMeansEn: string
  whatItMeansNe: string
  exampleEn?: string
  exampleNe?: string
  beforeYouContinueEn: string
  beforeYouContinueNe: string
  required: boolean
  confidence: string
}

interface GuidanceResponse {
  guidance: GuidanceItem[]
  nextStepEn: string
  nextStepNe: string
  limitations: string[]
}

export function AssistantEngine({ fieldsText }: { fieldsText: string }) {
  const { lang } = useLanguage()
  const [understanding, setUnderstanding] = useState<UnderstandResponse | null>(null)
  const [guidance, setGuidance] = useState<GuidanceResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fields = useMemo(() => parseFields(fieldsText), [fieldsText])

  useEffect(() => {
    let cancelled = false
    async function run() {
      if (!fields.length) return
      setLoading(true)
      setError(null)
      try {
        const [u, g] = await Promise.all([
          fetch('/api/v1/forms/understand', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ fields }),
          }),
          fetch('/api/v1/guidance/next', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ fields }),
          }),
        ])
        if (!u.ok || !g.ok) throw new Error('Request failed')
        const uj = (await u.json()) as UnderstandResponse
        const gj = (await g.json()) as GuidanceResponse
        if (!cancelled) {
          setUnderstanding(uj)
          setGuidance(gj)
        }
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Unknown error')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    run()
    return () => {
      cancelled = true
    }
  }, [fields])

  if (loading) {
    return (
      <div className="mt-6 flex items-center justify-center gap-3 rounded-2xl border border-brand-line bg-card p-10 text-sm text-brand-muted">
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        {lang === 'en' ? 'Analysing fields…' : 'फाँत विश्लेषण हुँदैछ…'}
      </div>
    )
  }

  if (error) {
    return (
      <Alert variant="destructive" className="mt-6">
        <AlertTriangle className="h-4 w-4" aria-hidden="true" />
        <AlertTitle>{lang === 'en' ? 'Error' : 'त्रुटि'}</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    )
  }

  if (!understanding || !guidance) return null

  const pick = (en: string, ne: string) => (lang === 'en' ? en : ne)

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-2">
      {/* Groups + explanations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <ListTree className="h-5 w-5 text-brand-green" aria-hidden="true" />
            {lang === 'en' ? 'Field groups' : 'फाँत समूह'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-3 flex flex-wrap items-center gap-2 text-xs text-brand-muted">
            <Badge className="bg-brand-green-soft text-brand-green-dark">
              {understanding.fields.length} {lang === 'en' ? 'fields' : 'फाँत'}
            </Badge>
            <Badge variant="outline">{understanding.category}</Badge>
          </div>
          <div className="max-h-[28rem] space-y-4 overflow-y-auto scroll-thin pr-2">
            {understanding.groups.map((g) => (
              <div key={g.key}>
                <h3 className="text-sm font-bold text-brand-ink">
                  {pick(g.titleEn, g.titleNe)}{' '}
                  <span className="ml-1 text-xs font-normal text-brand-muted">({g.fieldIds.length})</span>
                </h3>
                <ul className="mt-2 space-y-2">
                  {g.fieldIds.map((fid) => {
                    const f = understanding.fields.find((x) => x.id === fid)
                    if (!f) return null
                    return (
                      <li key={fid} className="rounded-lg border border-brand-line bg-background p-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-brand-ink">{f.label}</span>
                          <div className="flex items-center gap-1.5">
                            {f.required && (
                              <Badge className="bg-rose-100 text-rose-700" variant="secondary">
                                {lang === 'en' ? 'Required' : 'अनिवार्य'}
                              </Badge>
                            )}
                            <Badge variant="outline" className="text-xs">
                              {f.kind}
                            </Badge>
                            <span className="text-[10px] font-bold uppercase text-brand-muted">
                              {f.confidence}
                            </span>
                          </div>
                        </div>
                        <p className="mt-1 text-xs text-brand-muted">
                          {pick(f.explanationEn, f.explanationNe)}
                        </p>
                      </li>
                    )
                  })}
                </ul>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Per-field guidance */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Sparkles className="h-5 w-5 text-brand-green" aria-hidden="true" />
            {lang === 'en' ? 'Pre-submission guidance' : 'बुझाउनुअघिको मार्गदर्शन'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="max-h-[28rem] space-y-3 overflow-y-auto scroll-thin pr-2">
            {guidance.guidance.map((g) => (
              <div key={g.id} className="rounded-lg border border-brand-line bg-background p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-brand-ink">{pick(g.titleEn, g.titleNe)}</span>
                  {g.required && (
                    <Badge className="bg-rose-100 text-rose-700" variant="secondary">
                      {lang === 'en' ? 'Required' : 'अनिवार्य'}
                    </Badge>
                  )}
                </div>
                <p className="mt-1 text-xs text-brand-ink">
                  <strong className="text-brand-green-dark">
                    {lang === 'en' ? 'What it means: ' : 'अर्थ: '}
                  </strong>
                  {pick(g.whatItMeansEn, g.whatItMeansNe)}
                </p>
                {g.exampleEn && (
                  <p className="mt-1 text-xs text-brand-muted">
                    <strong>{lang === 'en' ? 'Example: ' : 'उदाहरण: '}</strong>
                    <code className="rounded bg-brand-green-soft px-1 py-0.5 text-brand-green-dark">
                      {pick(g.exampleEn, g.exampleNe || '')}
                    </code>
                  </p>
                )}
                <p className="mt-1.5 rounded-md bg-brand-green-soft/60 p-2 text-xs text-brand-ink">
                  <strong className="text-brand-green-dark">
                    {lang === 'en' ? 'Before you continue: ' : 'अगाडि बढ्नुअघि: '}
                  </strong>
                  {pick(g.beforeYouContinueEn, g.beforeYouContinueNe)}
                </p>
              </div>
            ))}
          </div>
          <Alert className="mt-4 border-brand-green/20 bg-brand-green-soft/40 text-brand-green-dark">
            <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
            <AlertTitle className="text-sm font-bold">
              {lang === 'en' ? 'Next step' : 'अर्को चरण'}
            </AlertTitle>
            <AlertDescription className="text-xs">{pick(guidance.nextStepEn, guidance.nextStepNe)}</AlertDescription>
          </Alert>
        </CardContent>
      </Card>

      {/* Limitations */}
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Info className="h-5 w-5 text-brand-green" aria-hidden="true" />
            {lang === 'en' ? 'Limitations' : 'सीमितता'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="grid gap-2 text-sm text-brand-muted sm:grid-cols-2">
            {[...(understanding.limitations || []), ...guidance.limitations].map((l, i) => (
              <li key={i} className="flex items-start gap-2">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-green" aria-hidden="true" />
                {l}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
