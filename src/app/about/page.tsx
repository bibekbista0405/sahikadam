'use client'

import { useState } from 'react'
import { ShieldCheck, EyeOff, CheckCircle2, XCircle, Footprints, Download, Smartphone } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useLanguage } from '@/components/language-provider'

export default function AboutPage() {
  const { lang, t } = useLanguage()
  const isNe = lang === 'ne'

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:py-12">
      <header className="mb-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-brand-green/30 bg-brand-green-soft px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand-green-dark">
          <Footprints className="h-3.5 w-3.5" aria-hidden="true" />
          {t('brand')} · सहीकदम
        </div>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-brand-ink sm:text-4xl">
          {isNe ? 'सहीकदम बारे' : 'About SahiKadam'}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-brand-muted sm:text-base">
          {isNe
            ? 'सहीकदमको अर्थ "सही कदम" हो। हामी नेपाली नागरिकलाई सरकारी सेवा बुझ्न र तयारी गर्न मद्दत गर्छौँ।'
            : 'SahiKadam means "the right step". We help Nepali citizens understand and prepare for government services.'}
        </p>
        <p className="mt-1 text-base font-bold text-brand-green-dark">
          गल्ती हुनुअघि, सही कदम। — Before the mistake, the right step.
        </p>
      </header>

      <section className="grid gap-4 sm:grid-cols-2">
        <Card className="border-emerald-200 bg-emerald-50">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base text-emerald-900">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
              {isNe ? 'सहीकदम के हो' : 'What SahiKadam is'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm text-emerald-900">
              <li>· {isNe ? 'सरकारी सेवाको जानकारी सरल भाषामा (नेपाली र अंग्रेजी)।' : 'Clear, bilingual information about government services.'}</li>
              <li>· {isNe ? 'आवश्यक कागजात, योग्यता, शुल्क, प्रक्रिया चरणहरू।' : 'Required documents, eligibility, fees and process steps.'}</li>
              <li>· {isNe ? 'फाराम सहायक — फाँतको अर्थ र मार्गदर्शन।' : 'A form assistant that explains field meanings and gives guidance.'}</li>
              <li>· {isNe ? 'पोर्टल पहिचान — .gov.np डोमेन पहिचान तर पुष्टि छुट्टै।' : 'Portal detection — recognises .gov.np pattern but verifies separately.'}</li>
              <li>· {isNe ? 'ब्राउजर एक्सटेन्सन र मोबाइल आधार।' : 'Browser extension and mobile foundation.'}</li>
            </ul>
          </CardContent>
        </Card>

        <Card className="border-rose-200 bg-rose-50">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base text-rose-900">
              <XCircle className="h-5 w-5" aria-hidden="true" />
              {isNe ? 'सहीकदम के होइन' : 'What SahiKadam is NOT'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm text-rose-900">
              <li>· {isNe ? 'सरकारी निकाय होइन।' : 'Not a government authority.'}</li>
              <li>· {isNe ? 'तपाईंको सट्टा फाराम बुझाउँदैन।' : 'Does not submit forms on your behalf.'}</li>
              <li>· {isNe ? 'संवेदनशील व्यक्तिगत विवरण संकलन गर्दैन।' : 'Does not collect sensitive personal data.'}</li>
              <li>· {isNe ? 'पासवर्ड, OTP, फाइल वा नागरिकता नम्बर पढ्दैन।' : 'Never reads passwords, OTPs, files or citizenship numbers.'}</li>
              <li>· {isNe ? 'आधिकारिक स्रोतको प्रतिस्थापन होइन।' : 'Not a replacement for the official source.'}</li>
            </ul>
          </CardContent>
        </Card>
      </section>

      <section className="mt-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <EyeOff className="h-5 w-5 text-brand-green" aria-hidden="true" />
              {isNe ? 'गोपनीयता प्रतिबद्धता' : 'Privacy commitment'}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-brand-ink">
            <p>
              {isNe
                ? 'हाम्रो फाराम इन्जिन, मार्गदर्शन इन्जिन र प्रमाणीकरण इन्जिनले फाँतको मेटाडेटा मात्र स्वीकार्छन् — नाम, प्रकार, अनिवार्यता र विकल्प। तपाईंले कुनै पनि सरकारी साइटमा टाइप गरेको मान कहिल्यै पढिँदैन, भण्डारण हुँदैन वा पठाइँदैन।'
                : 'Our form engine, guidance engine and validation engine accept only field metadata — labels, types, required flags and options. We never read, store or transmit the values you type on any government site.'}
            </p>
            <p>
              {isNe
                ? 'प्रमाणीकरण इन्जिनले मात्र मिति, फोन, इमेल, नामजस्ता गैर-संवेदनशील फाँतको मान स्वीकार्छ। पासवर्ड, OTP, फाइल वा नागरिकता नम्बर कहिल्याई स्वीकार्दैन — रनटाइममा अस्वीकृत हुन्छ।'
                : 'The validation engine accepts values only for non-sensitive fields (date, phone, email, names). Passwords, OTPs, files or citizenship numbers are never accepted — rejected at runtime.'}
            </p>
          </CardContent>
        </Card>
      </section>

      <section className="mt-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ShieldCheck className="h-5 w-5 text-brand-green" aria-hidden="true" />
              {isNe ? 'पुष्टि स्थिति' : 'Verification status'}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-brand-ink">
            <p>
              {isNe
                ? 'हरेक सेवा र पोर्टलमा पुष्टि स्थिति देखाइन्छ: पुष्टि भएको (हरियो), पुष्टि चाहियो (अम्बर), वा अस्वीकृत (रातो)। पुष्टि नभएको जानकारी कहिल्याई आधिकारिक रूपमा प्रस्तुत हुँदैन।'
                : 'Every service and portal displays its verification status: verified (green), needs verification (amber), or rejected (red). Unverified information is never presented as authoritative.'}
            </p>
          </CardContent>
        </Card>
      </section>

      <section className="mt-8 grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <Download className="h-5 w-5 text-brand-green" aria-hidden="true" />
              {isNe ? 'ब्राउजर एक्सटेन्सन' : 'Browser extension'}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-brand-muted">
            {isNe
              ? '/public/extension/ मा उपलब्ध। यो अनप्याक गरी Chrome मा लोड गर्न सकिन्छ।'
              : 'Available in /public/extension/. Load as unpacked in Chrome.'}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <Smartphone className="h-5 w-5 text-brand-green" aria-hidden="true" />
              {isNe ? 'मोबाइल आधार' : 'Mobile foundation'}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-brand-muted">
            {isNe
              ? '/public/mobile/ मा Expo React Native स्टार्टर। npx expo start ले चलाउनुहोस्।'
              : 'Expo React Native starter in /public/mobile/. Run with npx expo start.'}
          </CardContent>
        </Card>
      </section>

      <p className="mt-8 text-center text-xs text-brand-muted">
        {t('footerNotGov')}
      </p>
    </div>
  )
}
