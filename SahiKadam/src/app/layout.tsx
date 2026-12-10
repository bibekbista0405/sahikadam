import type { Metadata, Viewport } from 'next'
import { Noto_Sans, Noto_Sans_Devanagari } from 'next/font/google'
import './globals.css'
import { Toaster } from '@/components/ui/toaster'
import { LanguageProvider } from '@/components/language-provider'
import { Providers } from '@/components/providers'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { BottomNav } from '@/components/bottom-nav'

const notoSans = Noto_Sans({
  variable: '--font-noto-sans',
  subsets: ['latin'],
  display: 'swap',
})

const notoDevanagari = Noto_Sans_Devanagari({
  variable: '--font-noto-devanagari',
  subsets: ['devanagari'],
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: 'SahiKadam — सहीकदम | Nepal government services guide',
    template: '%s · SahiKadam',
  },
  description:
    'SahiKadam (सहीकदम) helps Nepali citizens understand and prepare for government services — passport, national ID, driving licence, PAN, citizenship. Bilingual English/Nepali. Privacy-first.',
  keywords: [
    'SahiKadam',
    'सहीकदम',
    'Nepal government services',
    'passport Nepal',
    'national ID Nepal',
    'driving licence Nepal',
    'PAN registration',
    'citizenship certificate',
    'bilingual guide',
  ],
  authors: [{ name: 'SahiKadam' }],
  applicationName: 'SahiKadam',
  manifest: '/manifest.json',
  icons: {
    icon: [
      { url: '/logo-symbol.svg', type: 'image/svg+xml' },
      { url: '/favicon-32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon-64.png', sizes: '64x64', type: 'image/png' },
    ],
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  openGraph: {
    title: 'SahiKadam — सहीकदम',
    description: 'Understand Nepal government services before you apply. Bilingual EN/NE.',
    type: 'website',
    locale: 'ne_NP',
    alternateLocale: 'en_US',
    images: [
      { url: '/icon-512.png', width: 512, height: 512, alt: 'SahiKadam' },
    ],
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#003893',
  viewportFit: 'cover',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${notoSans.variable} ${notoDevanagari.variable} antialiased bg-background text-foreground`}
      >
        <Providers>
          <LanguageProvider>
            <div className="flex min-h-screen flex-col">
              <Header />
              <main className="flex-1 pb-20 md:pb-0">{children}</main>
              <Footer />
            </div>
            <BottomNav />
            <Toaster />
          </LanguageProvider>
        </Providers>
      </body>
    </html>
  )
}
