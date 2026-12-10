'use client'

import { useState } from 'react'
import { Sparkles, ShieldCheck, AlertTriangle, Wand2, ClipboardList, CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { useLanguage } from '@/components/language-provider'
import { AssistantEngine } from '@/components/assistant/assistant-engine'

const SAMPLE_FORMS: Record<string, string> = {
  passport: `Full name*
Date of birth*
Gender
Citizenship number*
Email address
Mobile number*
Province
District
Municipality
Ward number
Upload passport photo
Upload citizenship
Application type`,
  pan: `Full name*
Date of birth*
Father's name
Mother's name
Citizenship number*
Mobile number*
Email
Business name
Business type
Upload citizenship`,
  licence: `Full name*
Date of birth*
Citizenship number*
Blood group
Mobile number*
Address
Province
District
License category
Medical certificate upload`,
}

export default function AssistantPage() {
  const { lang } = useLanguage()
  const [mode, setMode] = useState<'paste' | 'sample'>('sample')
  const [rawFields, setRawFields] = useState<string>(SAMPLE_FORMS.passport)
  const [submitted, setSubmitted] = useState<string | null>(null)

  const fieldsText = submitted ?? rawFields

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:py-12">
      <header className="mb-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-brand-green/30 bg-brand-green-soft px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand-green-dark">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          Assistant · सहायक
        </div>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-brand-ink sm:text-4xl">
          {lang === 'en' ? 'Form assistant' : 'फाराम सहायक'}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-brand-muted sm:text-base">
          {lang === 'en'
            ? 'Paste a list of form fields (one per line) or pick a sample form. SahiKadam will group them, explain each one and give pre-submission guidance — without ever reading field values.'
            : 'फारामका फाँतहरू (एक लाइनमा एक) टाँस्नुहोस् वा नमुना छान्नुहोस्। सहीकदमले तिनलाई समूहबद्ध गर्छ, प्रत्येकलाई बुझाउँछ र बुझाउनुअघिको मार्गदर्शन दिन्छ — तपाईंले भर्ने मान कहिल्यै नपढिकन।'}
        </p>
      </header>

      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-green-soft text-brand-green-dark">1</span>
              {lang === 'en' ? 'Provide fields' : 'फाँत दिनुहोस्'}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0 text-xs text-brand-muted">
            {lang === 'en'
              ? 'Paste a list or pick a sample form. Only labels and types — no values.'
              : 'सूची टाँस्नुहोस् वा नमुना छान्नुहोस्। नाम र प्रकार मात्र — मान होइन।'}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-green-soft text-brand-green-dark">2</span>
              {lang === 'en' ? 'Understand groups' : 'समूह बुझ्नुहोस्'}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0 text-xs text-brand-muted">
            {lang === 'en'
              ? 'See fields grouped by type with bilingual explanations.'
              : 'प्रकार अनुसार समूहबद्ध फाँत हेर्नुहोस् — द्विभाषिक व्याख्यासहित।'}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-green-soft text-brand-green-dark">3</span>
              {lang === 'en' ? 'Get guidance' : 'मार्गदर्शन पाउनुहोस्'}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0 text-xs text-brand-muted">
            {lang === 'en'
              ? 'See what each field means, examples and what to check before continuing.'
              : 'प्रत्येक फाँतको अर्थ, उदाहरण र जाँच्नुपर्ने कुरा हेर्नुहोस्।'}
          </CardContent>
        </Card>
      </div>

      <Tabs value={mode} onValueChange={(v) => setMode(v as 'paste' | 'sample')}>
        <TabsList className="grid w-full grid-cols-2 sm:w-auto">
          <TabsTrigger value="sample" className="min-h-[44px]">
            <Wand2 className="mr-2 h-4 w-4" aria-hidden="true" />
            {lang === 'en' ? 'Sample forms' : 'नमुना फाराम'}
          </TabsTrigger>
          <TabsTrigger value="paste" className="min-h-[44px]">
            <ClipboardList className="mr-2 h-4 w-4" aria-hidden="true" />
            {lang === 'en' ? 'Paste your own' : 'आफ्नै टाँस्नुहोस्'}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="sample" className="mt-4">
          <div className="flex flex-wrap gap-2">
            {Object.entries(SAMPLE_FORMS).map(([key, value]) => (
              <Button
                key={key}
                variant={rawFields === value ? 'default' : 'outline'}
                onClick={() => {
                  setRawFields(value)
                  setSubmitted(null)
                }}
                className="min-h-[44px] capitalize"
              >
                {key}
              </Button>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="paste" className="mt-4">
          <label htmlFor="fields" className="mb-1 block text-sm font-semibold text-brand-ink">
            {lang === 'en' ? 'Paste form fields (one per line)' : 'फारामका फाँत टाँस्नुहोस् (एक लाइनमा एक)'}
          </label>
          <Textarea
            id="fields"
            value={rawFields}
            onChange={(e) => setRawFields(e.target.value)}
            placeholder={'Full name*\nDate of birth*\nCitizenship number*\nMobile number*\nUpload citizenship'}
            className="min-h-[160px]"
          />
        </TabsContent>
      </Tabs>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Button
          onClick={() => setSubmitted(rawFields)}
          className="min-h-[48px]"
          disabled={!rawFields.trim()}
        >
          <Sparkles className="mr-2 h-4 w-4" aria-hidden="true" />
          {lang === 'en' ? 'Analyse fields' : 'फाँत विश्लेषण गर्नुहोस्'}
        </Button>
        <span className="text-xs text-brand-muted">
          {lang === 'en'
            ? 'Field labels are sent to the API. No field values are ever sent.'
            : 'फाँतका नाम मात्र API मा पठाइन्छ। कुनै मान पठाइँदैन।'}
        </span>
      </div>

      <Alert className="mt-4 border-amber-200 bg-amber-50 text-amber-900">
        <AlertTriangle className="h-4 w-4 text-amber-600" aria-hidden="true" />
        <AlertTitle className="text-sm font-bold">
          {lang === 'en' ? 'Privacy first' : 'गोपनीयता पहिलो'}
        </AlertTitle>
        <AlertDescription className="text-xs">
          {lang === 'en'
            ? 'SahiKadam never submits forms. Always complete the final step on the official government portal.'
            : 'सहीकदमले फाराम बुझाउँदैन। अन्तिम चरण सधैँ आधिकारिक सरकारी पोर्टलमा पूरा गर्नुहोस्।'}
        </AlertDescription>
      </Alert>

      {submitted && (
        <AssistantEngine key={submitted} fieldsText={fieldsText} />
      )}

      {!submitted && (
        <div className="mt-6 rounded-2xl border border-dashed border-brand-line bg-brand-green-soft/20 p-10 text-center">
          <ShieldCheck className="mx-auto h-8 w-8 text-brand-green" aria-hidden="true" />
          <p className="mt-3 text-sm font-semibold text-brand-ink">
            {lang === 'en' ? 'Ready when you are' : 'तपाईं तयार हुनुहोस्'}
          </p>
          <p className="mt-1 text-xs text-brand-muted">
            {lang === 'en'
              ? 'Pick a sample form or paste your own fields, then tap Analyse.'
              : 'नमुना छान्नुहोस् वा आफ्नै फाँत टाँसेर विश्लेषण थिच्नुहोस्।'}
          </p>
        </div>
      )}
    </div>
  )
}
