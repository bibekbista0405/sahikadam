'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, FileText, Globe, BookMarked, ScrollText } from 'lucide-react'
import { cn } from '@/lib/utils'

const NAV = [
  { href: '/admin', label: 'Dashboard', Icon: LayoutDashboard, exact: true },
  { href: '/admin/services', label: 'Services', Icon: FileText },
  { href: '/admin/portals', label: 'Portals', Icon: Globe },
  { href: '/admin/rules', label: 'Rules', Icon: BookMarked },
  { href: '/admin/audit', label: 'Audit log', Icon: ScrollText },
]

export function AdminNav({ horizontal }: { horizontal?: boolean }) {
  const pathname = usePathname()
  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(href + '/')

  if (horizontal) {
    return (
      <nav className="flex gap-2 overflow-x-auto scroll-thin" aria-label="Admin mobile nav">
        {NAV.map((item) => {
          const Icon = item.Icon
          const active = isActive(item.href, item.exact)
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold',
                active
                  ? 'border-brand-green bg-brand-green-soft text-brand-green-dark'
                  : 'border-brand-line bg-background text-brand-ink',
              )}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {item.label}
            </Link>
          )
        })}
      </nav>
    )
  }

  return (
    <nav className="flex flex-col gap-1" aria-label="Admin nav">
      {NAV.map((item) => {
        const Icon = item.Icon
        const active = isActive(item.href, item.exact)
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              'inline-flex min-h-[44px] items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold',
              active
                ? 'bg-brand-green-soft text-brand-green-dark'
                : 'text-brand-ink hover:bg-brand-green-soft',
            )}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}
