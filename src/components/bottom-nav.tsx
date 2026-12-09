'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutGrid, Sparkles, Info } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useLanguage } from '@/components/language-provider'

export function BottomNav() {
  const pathname = usePathname()
  const { t } = useLanguage()
  const items = [
    { href: '/services', label: t('navServices'), Icon: LayoutGrid },
    { href: '/assistant', label: t('navAssistant'), Icon: Sparkles },
    { href: '/about', label: t('navAbout'), Icon: Info },
  ]
  const isActive = (href: string) => pathname === href || pathname.startsWith(href + '/')
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-brand-line bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 md:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      aria-label="Bottom navigation"
    >
      <ul className="mx-auto flex max-w-md items-stretch">
        {items.map((item) => {
          const active = isActive(item.href)
          const Icon = item.Icon
          return (
            <li key={item.href} className="flex-1">
              <Link
                href={item.href}
                className={cn(
                  'flex min-h-[56px] flex-col items-center justify-center gap-1 px-2 text-[11px] font-semibold transition-colors',
                  active ? 'text-brand-green-dark' : 'text-brand-muted',
                )}
                aria-current={active ? 'page' : undefined}
              >
                <Icon className={cn('h-5 w-5', active && 'text-brand-green')} aria-hidden="true" />
                <span className="leading-tight">{item.label}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
