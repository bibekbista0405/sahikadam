'use client'

import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { useLanguage } from '@/components/language-provider'
import { LanguageToggle } from '@/components/language-toggle'
import { TextSizeToggle } from '@/components/text-size-toggle'
import { C } from '@/lib/copy'
import { useFiles } from '@/lib/journey'
import { cn } from '@/lib/utils'

export function Header() {
  const { pick } = useLanguage()
  const pathname = usePathname()
  const fileCount = Object.keys(useFiles()).length
  const nav = [
    { href: '/services', label: pick(C.navServices) },
    { href: '/assistant', label: pick(C.navHelper) },
    { href: '/files', label: pick(C.navFiles), count: fileCount },
  ]
  const active = (href: string) => pathname === href || pathname.startsWith(href + '/')

  return (
    <header className="sticky top-0 z-40 border-b border-rule bg-surface/95 backdrop-blur supports-[backdrop-filter]:bg-surface/85 print:hidden">
      <div className="sk-dhaka" aria-hidden="true" />
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4">
        <Link href="/" className="flex items-center gap-2.5" aria-label="SahiKadam home">
          <Image src="/logo-symbol.svg" alt="" width={34} height={34} priority className="h-[34px] w-[34px]" />
          <span className="flex flex-col leading-none">
            <span lang="ne" className="text-[1.3rem] font-extrabold text-ink">सहीकदम</span>
            <span className="text-[0.72rem] font-medium text-slate">SahiKadam</span>
          </span>
        </Link>
        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          {nav.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              aria-current={active(n.href) ? 'page' : undefined}
              className={cn(
                'relative rounded-md px-3 py-2 font-semibold text-text hover:bg-wash',
                active(n.href) && 'text-ink after:absolute after:inset-x-3 after:-bottom-[13px] after:h-[3px] after:rounded-full after:bg-ink',
              )}
            >
              {n.label}
              {n.count ? (
                <span className="ml-1.5 rounded-full bg-marigold-soft px-1.5 text-[0.75rem] font-bold text-ink">{n.count}</span>
              ) : null}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <TextSizeToggle />
          <LanguageToggle />
        </div>
      </div>
    </header>
  )
}
