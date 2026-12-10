'use client'

import Link from 'next/link'
import Image from 'next/image'
import { ShieldCheck } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'

export function Footer() {
  const { t } = useLanguage()
  return (
    <footer className="mt-auto border-t border-brand-line bg-brand-green-soft/40">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <Image
              src="/logo-symbol.svg"
              alt=""
              width={36}
              height={36}
              className="h-9 w-9 shrink-0 rounded-xl shadow-sm"
            />
            <div className="flex flex-col">
              <span className="text-sm font-extrabold text-brand-ink">{t('brand')}</span>
              <span className="text-xs text-brand-muted">{t('footerTagline')}</span>
            </div>
          </div>
          <nav className="flex flex-wrap gap-x-5 gap-y-2 text-sm" aria-label="Footer">
            <Link href="/services" className="text-brand-muted hover:text-brand-green-dark">
              {t('navServices')}
            </Link>
            <Link href="/assistant" className="text-brand-muted hover:text-brand-green-dark">
              {t('navAssistant')}
            </Link>
            <Link href="/about" className="text-brand-muted hover:text-brand-green-dark">
              {t('navAbout')}
            </Link>
            <Link href="/privacy" className="text-brand-muted hover:text-brand-green-dark">
              {t('navPrivacy')}
            </Link>
            <Link href="/admin" className="text-brand-muted hover:text-brand-green-dark">
              {t('navAdmin')}
            </Link>
          </nav>
        </div>
        <div className="flex items-start gap-2 rounded-lg bg-background p-3 text-xs text-brand-muted">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-green" aria-hidden="true" />
          <span>{t('footerNotGov')}</span>
        </div>
        <p className="text-center text-xs text-brand-muted">{t('footerCopyright')}</p>
      </div>
    </footer>
  )
}
