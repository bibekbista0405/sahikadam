import type { Metadata, Viewport } from 'next'
import { Mukta } from 'next/font/google'
import './globals.css'
import { Toaster } from '@/components/ui/toaster'
import { LanguageProvider } from '@/components/language-provider'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { BottomNav } from '@/components/bottom-nav'

const mukta = Mukta({
  variable: '--font-mukta',
  subsets: ['latin', 'devanagari'],
  weight: ['400', '500', '700', '800'],
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: 'SahiKadam — सहीकदम | Prepare for Nepal government services',
    template: '%s · SahiKadam',
  },
  description:
    'Prepare for Nepal government services before you apply: documents, fees, steps and a check of your details. Nepali and English. Nothing you type is stored.',
  applicationName: 'SahiKadam',
  manifest: '/manifest.json',
  icons: {
    icon: [
      { url: '/logo-symbol.svg', type: 'image/svg+xml' },
      { url: '/favicon-32.png', sizes: '32x32', type: 'image/png' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  openGraph: {
    title: 'SahiKadam — सहीकदम',
    description: 'Prepare for Nepal government services before you apply.',
    type: 'website',
    locale: 'ne_NP',
    alternateLocale: 'en_US',
    images: [{ url: '/icon-512.png', width: 512, height: 512, alt: 'SahiKadam' }],
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#102a54',
  viewportFit: 'cover',
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ne" suppressHydrationWarning>
      <head>
        {/* Applies the saved reading size before first paint so the page does not jump. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var t=localStorage.getItem('sahikadam-text');if(t==='lg'||t==='xl')document.documentElement.setAttribute('data-text',t);var l=localStorage.getItem('sahikadam-lang');if(l==='en')document.documentElement.lang='en'}catch(e){}",
          }}
        />
      </head>
      <body className={`${mukta.variable} font-sans antialiased`}>
          <LanguageProvider>
            <a
              href="#main"
              className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-surface focus:px-4 focus:py-2"
            >
              मुख्य भागमा जानुहोस् · Skip to content
            </a>
            <div className="flex min-h-screen flex-col">
              <Header />
              <main id="main" className="flex-1 pb-24 md:pb-0">
                {children}
              </main>
              <Footer />
            </div>
            <BottomNav />
            <Toaster />
          </LanguageProvider>
      </body>
    </html>
  )
}
