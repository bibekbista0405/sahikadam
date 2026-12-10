import Link from 'next/link'
import { ArrowRight, ShieldCheck, Footprints, BookOpen, Sparkles, Download, Smartphone } from 'lucide-react'
import { db } from '@/lib/db'
import { HomeContent } from '@/components/home/home-content'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const services = await db.service.findMany({
    where: { status: 'published' },
    include: { category: true },
    orderBy: [{ titleEn: 'asc' }],
    take: 6,
  })
  const featured = services.map((s) => ({
    id: s.id,
    titleEn: s.titleEn,
    titleNe: s.titleNe,
    descriptionEn: s.descriptionEn,
    descriptionNe: s.descriptionNe,
    departmentEn: s.departmentEn,
    departmentNe: s.departmentNe,
    categoryNameEn: s.category.nameEn,
    categoryNameNe: s.category.nameNe,
    verificationStatus: s.verificationStatus,
    officialUrl: s.officialUrl,
    processingTimeEn: s.processingTimeEn,
    processingTimeNe: s.processingTimeNe,
  }))

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-brand-line bg-gradient-to-br from-brand-green-soft via-background to-background">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:py-16 lg:grid-cols-[1.2fr_1fr] lg:items-center lg:py-20">
          <div className="flex flex-col gap-5">
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-brand-green/30 bg-background px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand-green-dark">
              <Footprints className="h-3.5 w-3.5" aria-hidden="true" />
              सहीकदम · Before the mistake, the right step
            </span>
            <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-brand-ink sm:text-4xl lg:text-5xl">
              Understand Nepal government services <span className="text-brand-green">before you apply</span>
            </h1>
            <p className="max-w-xl text-base text-brand-muted sm:text-lg">
              SahiKadam explains documents, eligibility, fees and steps for Nepal government
              services — passport, national ID, driving licence, PAN, citizenship — in simple
              Nepali and English. Prepare with confidence.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/services"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-brand-green px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-brand-green-dark"
              >
                Browse services
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/assistant"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-brand-line bg-background px-5 py-3 text-sm font-bold text-brand-ink transition hover:bg-brand-green-soft"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                Try the form assistant
              </Link>
            </div>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-4 text-xs text-brand-muted">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-brand-green" aria-hidden="true" /> Privacy-first
              </span>
              <span className="inline-flex items-center gap-1.5">
                <BookOpen className="h-4 w-4 text-brand-green" aria-hidden="true" /> Bilingual EN/NE
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Download className="h-4 w-4 text-brand-green" aria-hidden="true" /> Browser extension
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Smartphone className="h-4 w-4 text-brand-green" aria-hidden="true" /> Mobile-ready
              </span>
            </div>
          </div>

          {/* Hero side card: sample service preview */}
          <div className="relative rounded-2xl border border-brand-line bg-card p-5 shadow-sm lg:p-6">
            <div className="absolute -right-3 -top-3 rounded-full bg-brand-green px-3 py-1 text-xs font-bold text-white shadow">
              Sample
            </div>
            <div className="flex items-center justify-between">
              <span className="rounded-md bg-brand-green-soft px-2 py-1 text-xs font-bold text-brand-green-dark">
                Passport · राहदानी
              </span>
              <span className="text-xs text-brand-muted">Processing: 30–45 days</span>
            </div>
            <h3 className="mt-3 text-lg font-extrabold text-brand-ink">Nepal e-Passport</h3>
            <p className="mt-1 text-sm text-brand-muted">
              Documents, eligibility, fees and process steps — explained step by step.
            </p>
            <ul className="mt-4 space-y-2 text-sm text-brand-ink">
              <li className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-green" />
                Citizenship certificate (original)
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-green" />
                Existing passport (renewal)
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-green" />
                NPR 5,000 (adult) / 4,000 (minor)
              </li>
            </ul>
            <Link
              href="/services/passport"
              className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-brand-green hover:underline"
            >
              View this service
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Featured services */}
      <HomeContent featured={featured} />

      {/* How it works */}
      <section className="border-t border-brand-line bg-brand-green-soft/30">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-extrabold tracking-tight text-brand-ink sm:text-3xl">
              How it works
            </h2>
            <p className="mt-2 text-sm text-brand-muted sm:text-base">
              Three simple steps — from choosing a service to preparing your application.
            </p>
          </div>
          <ol className="mt-10 grid gap-5 md:grid-cols-3">
            <li className="rounded-2xl border border-brand-line bg-card p-6 shadow-sm">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-green text-white font-extrabold">
                1
              </div>
              <h3 className="mt-4 text-lg font-bold text-brand-ink">Choose a service</h3>
              <p className="mt-1 text-sm text-brand-muted">
                Find the government service you need from the directory — passport, national ID,
                licence, PAN, citizenship and more.
              </p>
            </li>
            <li className="rounded-2xl border border-brand-line bg-card p-6 shadow-sm">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-green text-white font-extrabold">
                2
              </div>
              <h3 className="mt-4 text-lg font-bold text-brand-ink">Read what to prepare</h3>
              <p className="mt-1 text-sm text-brand-muted">
                See required documents, eligibility, fees and the official process steps — in
                Nepali and English.
              </p>
            </li>
            <li className="rounded-2xl border border-brand-line bg-card p-6 shadow-sm">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-green text-white font-extrabold">
                3
              </div>
              <h3 className="mt-4 text-lg font-bold text-brand-ink">Prepare and go</h3>
              <p className="mt-1 text-sm text-brand-muted">
                Use the assistant to understand any form before you submit on the official
                portal. Always complete submission on the official site.
              </p>
            </li>
          </ol>
        </div>
      </section>

      {/* Privacy / trust */}
      <section className="border-t border-brand-line">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
          <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-brand-green-soft px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand-green-dark">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Privacy first, always
              </span>
              <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-brand-ink sm:text-3xl">
                We never read what you type
              </h2>
              <p className="mt-3 text-sm text-brand-muted sm:text-base">
                SahiKadam is not a government authority and does not submit forms for you. Our
                form engine, guidance engine and validation engine accept only field metadata —
                labels, types and options. We never read, store or transmit field values you
                enter on any government site.
              </p>
              <ul className="mt-5 space-y-2 text-sm text-brand-ink">
                <li className="flex items-start gap-2">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-green" aria-hidden="true" />
                  No form submission on your behalf — ever.
                </li>
                <li className="flex items-start gap-2">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-green" aria-hidden="true" />
                  Verification status shown for every service and portal.
                </li>
                <li className="flex items-start gap-2">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-green" aria-hidden="true" />
                  Bilingual guidance, designed for first-time applicants.
                </li>
              </ul>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/privacy"
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-brand-line bg-background px-4 py-2 text-sm font-bold text-brand-ink hover:bg-brand-green-soft"
                >
                  Read the privacy policy
                </Link>
                <Link
                  href="/about"
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-bold text-brand-green hover:underline"
                >
                  What SahiKadam is (and is not)
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>

            {/* Extension + mobile cards */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-brand-line bg-card p-5 shadow-sm">
                <Download className="h-6 w-6 text-brand-green" aria-hidden="true" />
                <h3 className="mt-3 text-base font-bold text-brand-ink">Browser extension</h3>
                <p className="mt-1 text-sm text-brand-muted">
                  Load the unpacked extension to get guided help on any government form page.
                </p>
                <Link
                  href="/extension/manifest.json"
                  className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-brand-green hover:underline"
                >
                  Browse extension files
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
              <div className="rounded-2xl border border-brand-line bg-card p-5 shadow-sm">
                <Smartphone className="h-6 w-6 text-brand-green" aria-hidden="true" />
                <h3 className="mt-3 text-base font-bold text-brand-ink">Mobile foundation</h3>
                <p className="mt-1 text-sm text-brand-muted">
                  Installable PWA + Expo React Native starter in <code>/public/mobile</code>.
                </p>
                <Link
                  href="/mobile/App.tsx"
                  className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-brand-green hover:underline"
                >
                  View mobile starter
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
