'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutGrid, FileQuestion, FolderOpen } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'
import { C } from '@/lib/copy'
import { useFiles } from '@/lib/journey'
import { cn } from '@/lib/utils'

export function BottomNav() {
  const pathname = usePathname()
  const { pick } = useLanguage()
  const fileCount = Object.keys(useFiles()).length
  const items = [
    { href: '/services', label: pick(C.navServices), Icon: LayoutGrid },
    { href: '/assistant', label: pick(C.navHelper), Icon: FileQuestion },
    { href: '/files', label: pick(C.navFiles), Icon: FolderOpen, count: fileCount },
  ]
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-rule bg-surface md:hidden print:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      aria-label="Bottom navigation"
    >
      <ul className="mx-auto flex max-w-md">
        {items.map(({ href, label, Icon, count }) => {
          const active = pathname === href || pathname.startsWith(href + '/')
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'relative flex min-h-16 flex-col items-center justify-center gap-0.5 text-[0.8rem] font-semibold',
                  active ? 'text-ink' : 'text-slate',
                )}
              >
                {active && <span className="absolute inset-x-6 top-0 h-[3px] rounded-b-full bg-ink" aria-hidden="true" />}
                <span className="relative">
                  <Icon className="h-[22px] w-[22px]" aria-hidden="true" />
                  {count ? (
                    <span className="absolute -right-2.5 -top-1.5 min-w-[18px] rounded-full bg-marigold px-1 text-center text-[0.68rem] font-bold leading-[18px] text-ink-deep">
                      {count}
                    </span>
                  ) : null}
                </span>
                {label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
