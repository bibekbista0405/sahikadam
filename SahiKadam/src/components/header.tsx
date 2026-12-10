'use client'

import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { Menu } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { useLanguage } from '@/components/language-provider'
import { LanguageToggle } from '@/components/language-toggle'
import { useState } from 'react'

export function Header() {
  const { t } = useLanguage()
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  const navItems = [
    { href: '/services', label: t('navServices') },
    { href: '/assistant', label: t('navAssistant') },
    { href: '/extension', label: t('navExtension') },
    { href: '/about', label: t('navAbout') },
  ]

  const isActive = (href: string) =>
    pathname === href || (href !== '/' && pathname.startsWith(href))

  return (
    <header className="sticky top-0 z-40 w-full border-b border-brand-line bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4">
        <Link href="/" className="flex items-center gap-2.5" aria-label="SahiKadam home">
          <Image
            src="/logo-symbol.svg"
            alt=""
            width={36}
            height={36}
            priority
            className="h-9 w-9 rounded-xl shadow-sm"
          />
          <span className="flex flex-col leading-tight">
            <span className="text-base font-extrabold tracking-tight text-brand-ink">
              {t('brand')}
            </span>
            <span className="hidden text-[11px] text-brand-muted sm:block">
              {t('tagline')}
            </span>
          </span>
        </Link>

        <nav className="ml-auto hidden items-center gap-1 md:flex" aria-label="Primary">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'rounded-lg px-3 py-2 text-sm font-semibold transition-colors',
                isActive(item.href)
                  ? 'bg-brand-green-soft text-brand-green-dark'
                  : 'text-brand-ink hover:bg-brand-green-soft hover:text-brand-green-dark',
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2 md:ml-2">
          <LanguageToggle />
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden min-h-[44px] min-w-[44px]"
                aria-label="Open menu"
              >
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72">
              <SheetHeader>
                <SheetTitle className="text-left">{t('brand')}</SheetTitle>
              </SheetHeader>
              <nav className="mt-4 flex flex-col gap-1" aria-label="Mobile">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      'rounded-lg px-3 py-3 text-sm font-semibold transition-colors min-h-[44px]',
                      isActive(item.href)
                        ? 'bg-brand-green-soft text-brand-green-dark'
                        : 'text-brand-ink hover:bg-brand-green-soft',
                    )}
                  >
                    {item.label}
                  </Link>
                ))}
                <Link
                  href="/admin"
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-3 text-sm font-semibold text-brand-muted hover:bg-brand-green-soft min-h-[44px]"
                >
                  {t('navAdmin')}
                </Link>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
