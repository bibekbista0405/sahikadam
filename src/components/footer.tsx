'use client'

import Link from 'next/link'
import { useLanguage } from '@/components/language-provider'
import { C } from '@/lib/copy'

export function Footer() {
  const { pick } = useLanguage()
  const links = [
    { href: '/services', label: pick(C.navServices) },
    { href: '/assistant', label: pick(C.navHelper) },
    { href: '/extension', label: pick(C.navExtension) },
    { href: '/about', label: pick(C.navAbout) },
    { href: '/privacy', label: pick(C.navPrivacy) },
  ]
  return (
    <footer className="bg-surface print:hidden">
      <div className="sk-dhaka" aria-hidden="true" />
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 md:grid-cols-[1fr_auto]">
        <div className="max-w-md">
          <p className="text-lg font-extrabold text-ink">
            <span lang="ne">सहीकदम</span> <span className="font-medium text-slate">SahiKadam</span>
          </p>
          <p className="mt-2 text-[0.95rem] text-slate">{pick(C.never3)}</p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap content-start gap-x-6 gap-y-2">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="text-[0.95rem] text-text underline-offset-4 hover:underline">
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  )
}
