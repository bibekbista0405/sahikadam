'use client'

import { ShieldCheck, Lock, EyeOff, FileWarning, Database, Mail } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useLanguage } from '@/components/language-provider'

export default function PrivacyPage() {
  const { lang, t } = useLanguage()
  const isNe = lang === 'ne'

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:py-12">
      <header className="mb-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-brand-green/30 bg-brand-green-soft px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand-green-dark">
          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
          {isNe ? 'गोपनीयता नीति' : 'Privacy policy'}
        </div>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-brand-ink sm:text-4xl">
          {isNe ? 'गोपनीयता नीति' : 'Privacy policy'}
        </h1>
        <p className="mt-2 text-sm text-brand-muted">
          {isNe ? 'अन्तिम अपडेट: १ जनवरी २०२५' : 'Last updated: 1 January 2025'}
        </p>
      </header>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ShieldCheck className="h-5 w-5 text-brand-green" aria-hidden="true" />
              {isNe ? '१. सारांश' : '1. Summary'}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-brand-ink">
            <p>
              {isNe
                ? 'सहीकदमले तपाईंको व्यक्तिगत डेटा संकलन गर्दैन। हामी फारामका फाँतको मेटाडेटा मात्र हेर्छौँ — नाम, प्रकार, अनिवार्यता र विकल्प — र तपाईंले टाइप गरेको मान कहिल्याई पढ्दैनौँ।'
                : 'SahiKadam does not collect your personal data. We only look at form field metadata — labels, types, required flags and options — and never read the values you type.'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <EyeOff className="h-5 w-5 text-brand-green" aria-hidden="true" />
              {isNe ? '२. फाराम इन्जिन' : '2. Form engine'}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-brand-ink">
            <p>
              {isNe
                ? 'हाम्रो फाराम इन्जिन (forms/understand) र मार्गदर्शन इन्जिन (guidance/next) ले फाँतको मेटाडेटा मात्र स्वीकार्छ। यदि क्लाइन्टले "value" पठाए, अनुरोध अस्वीकृत हुन्छ।'
                : 'Our form engine (/api/v1/forms/understand) and guidance engine (/api/v1/guidance/next) accept only field metadata. If a client sends a "value", the request is rejected.'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <FileWarning className="h-5 w-5 text-brand-green" aria-hidden="true" />
              {isNe ? '३. प्रमाणीकरण इन्जिन' : '3. Validation engine'}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-brand-ink">
            <p>
              {isNe
                ? 'प्रमाणीकरण इन्जिनले मात्र गैर-संवेदनशील फाँतको मान स्वीकार्छ (मिति, फोन, इमेल, नाम)। पासवर्ड, OTP, फाइल वा नागरिकता नम्बर जस्ता संवेदनशील फाँत रनटाइममा अस्वीकृत हुन्छन्।'
                : 'The validation engine accepts values only for non-sensitive fields (date, phone, email, name). Sensitive fields (password, OTP, file, citizenship number) are rejected at runtime.'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Database className="h-5 w-5 text-brand-green" aria-hidden="true" />
              {isNe ? '४. डेटाबेस' : '4. Database'}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-brand-ink">
            <p>
              {isNe
                ? 'हामी सेवा, पोर्टल, नियम र प्रशासन प्रयोगकर्ता मात्र भण्डारण गर्छौँ। कुनै पनि नागरिकको व्यक्तिगत विवरण वा फाराम प्रविष्टि भण्डारण हुँदैन।'
                : 'We store only services, portals, rules and admin users. No citizen personal data or form entries are ever stored.'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Mail className="h-5 w-5 text-brand-green" aria-hidden="true" />
              {isNe ? '५. सम्पर्क' : '5. Contact'}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-brand-ink">
            <p>
              {isNe
                ? 'गोपनीयतासम्बन्धी प्रश्न: admin@sahikadam.np'
                : 'Privacy questions: admin@sahikadam.np'}
            </p>
          </CardContent>
        </Card>
      </div>

      <p className="mt-8 text-center text-xs text-brand-muted">{t('footerNotGov')}</p>
    </div>
  )
}
