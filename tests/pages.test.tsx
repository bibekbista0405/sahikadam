import { it, expect } from 'vitest'
import { renderToString } from 'react-dom/server'
import { createElement as h } from 'react'
import { LanguageProvider } from '@/components/language-provider'
import { HomeView } from '@/components/home/home-view'
import { ServiceJourney } from '@/components/journey/service-journey'
import { MyFiles } from '@/components/journey/my-files'
import { FormHelper } from '@/components/assistant/form-helper'
import AboutPage from '@/app/about/page'
import PrivacyPage from '@/app/privacy/page'
import ExtensionPage from '@/app/extension/page'

const svc = {
  id: 'passport', titleEn: 'Passport', titleNe: 'राहदानी', descriptionEn: 'd', descriptionNe: 'द',
  status: 'published', departmentEn: 'Dept', departmentNe: 'विभाग', officialUrl: 'https://example.gov.np/',
  verificationStatus: 'needs_verification', lastVerifiedAt: null, updatedAt: new Date().toISOString(),
  category: { slug: 'passport', nameEn: 'Passport', nameNe: 'राहदानी' },
  processingTimeEn: '', processingTimeNe: '',
  knowledgeBase: {
    requiredDocsEn: [{ name: 'Citizenship', description: 'copy' }], requiredDocsNe: [{ name: 'नागरिकता', description: 'प्रति' }],
    eligibilityEn: 'Citizens', eligibilityNe: 'नागरिक', feesEn: 'Rs 5000', feesNe: 'रु ५०००',
    processStepsEn: ['Apply online'], processStepsNe: ['अनलाइन आवेदन'], processingTimeEn: '', processingTimeNe: '',
  },
  portals: [{ id: 1, hostname: 'example.gov.np', officialUrl: 'https://example.gov.np/', verificationStatus: 'verified' }],
}
const file = { id: 'passport', titleEn: 'Passport', titleNe: 'राहदानी', categoryEn: 'Passport', categoryNe: 'राहदानी', categorySlug: 'passport', departmentEn: 'D', departmentNe: 'वि', descriptionEn: '', descriptionNe: '' }
const wrap = (el: React.ReactElement) => renderToString(h(LanguageProvider, null, el))

it('renders every redesigned page', () => {
  const pages: Record<string, string> = {
    home: wrap(h(HomeView, { services: [file] })),
    journey: wrap(h(ServiceJourney, { service: svc as never })),
    files: wrap(h(MyFiles, { services: [file] })),
    helper: wrap(h(FormHelper, { initialSample: 'passport' })),
    about: wrap(h(AboutPage)),
    privacy: wrap(h(PrivacyPage)),
    extension: wrap(h(ExtensionPage)),
  }
  for (const [k, html] of Object.entries(pages)) {
    expect(html.length, k).toBeGreaterThan(300)
  }
  expect(pages.home).toContain('कार्यालय एकै पटक जानुहोस्')
  expect(pages.journey).toContain('लैजानुपर्ने कागजात')
  expect(pages.journey).toContain('sk-file')
})
