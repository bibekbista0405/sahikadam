// Bilingual text helpers and language context for SahiKadam.
// Language is English ("en") or Nepali ("ne"). Nepali renders in Devanagari.

export type Lang = 'en' | 'ne'

export interface Bilingual {
  en: string
  ne: string
}

// Pick the right string from a bilingual object for the active language.
export function pick<T extends Bilingual>(text: T, lang: Lang): string {
  return text?.[lang] ?? text?.en ?? ''
}

// Pick the right property by language suffix (e.g. titleEn / titleNe).
export function pickField(obj: Record<string, unknown>, base: string, lang: Lang): string {
  const key = base + (lang === 'en' ? 'En' : 'Ne')
  const fallback = base + 'En'
  return (obj[key] as string) || (obj[fallback] as string) || ''
}

// Default UI strings used across citizen-facing pages.
export const UI: Record<string, Bilingual> = {
  brand: { en: 'SahiKadam', ne: 'सहीकदम' },
  tagline: { en: 'Before the mistake, the right step', ne: 'गल्ती हुनुअघि, सही कदम' },
  navServices: { en: 'Services', ne: 'सेवाहरू' },
  navAssistant: { en: 'Assistant', ne: 'सहायक' },
  navExtension: { en: 'Extension', ne: 'एक्स्टेन्सन' },
  navAbout: { en: 'About', ne: 'बारेमा' },
  navPrivacy: { en: 'Privacy', ne: 'गोपनीयता' },
  navAdmin: { en: 'Admin', ne: 'प्रशासन' },
  // Home hero
  heroKicker: { en: 'CITIZEN GUIDE FOR NEPAL', ne: 'नेपालका नागरिकका लागि सहयोगी' },
  heroTitle: {
    en: 'Understand government services before you apply',
    ne: 'आवेदन दिनुअघि सरकारी सेवा बुझ्नुहोस्',
  },
  heroSub: {
    en: 'SahiKadam explains documents, eligibility, fees and steps for Nepal government services in simple language — Nepali and English.',
    ne: 'सहीकदमले नेपालका सरकारी सेवाका कागजात, योग्यता, शुल्क र चरणहरू सरल भाषामा बुझाउँछ — नेपाली र अंग्रेजीमा।',
  },
  heroCta: { en: 'Browse services', ne: 'सेवाहरू हेर्नुहोस्' },
  heroAssistant: { en: 'Try the form assistant', ne: 'फाराम सहायक प्रयोग गर्नुहोस्' },
  // How it works
  howTitle: { en: 'How it works', ne: 'कसरी काम गर्छ' },
  step1Title: { en: 'Choose a service', ne: 'सेवा छान्नुहोस्' },
  step1Body: {
    en: 'Find the government service you need from the directory.',
    ne: 'तपाईंलाई चाहिएको सरकारी सेवा सूचीबाट खोज्नुहोस्।',
  },
  step2Title: { en: 'Read what to prepare', ne: 'के तयार गर्ने पढ्नुहोस्' },
  step2Body: {
    en: 'See required documents, eligibility, fees and process steps.',
    ne: 'आवश्यक कागजात, योग्यता, शुल्क र प्रक्रिया चरण हेर्नुहोस्।',
  },
  step3Title: { en: 'Prepare and go', ne: 'तयार गरेर जानुहोस्' },
  step3Body: {
    en: 'Use the assistant to understand any form before you submit on the official portal.',
    ne: 'आधिकारिक पोर्टलमा बुझाउनुअघि फाराम बुझ्न सहायक प्रयोग गर्नुहोस्।',
  },
  // Trust section
  trustTitle: { en: 'Privacy first, always', ne: 'गोपनीयता पहिलो, सधैँ' },
  trustBody: {
    en: 'SahiKadam is not a government authority and does not submit forms for you. We never read or store field values you type. We only look at field labels and types.',
    ne: 'सहीकदम सरकारी निकाय होइन र तपाईंको सट्टा फाराम बुझाउँदैन। हामी तपाईंले टाइप गरेको मान कहिल्यै पढ्दै वा भण्डारण गर्दैनौँ। हामी फाँतको नाम र प्रकार मात्र हेर्छौँ।',
  },
  // Services page
  searchPlaceholder: { en: 'Search services…', ne: 'सेवा खोज्नुहोस्…' },
  allCategories: { en: 'All categories', ne: 'सबै वर्ग' },
  noResults: { en: 'No services found.', ne: 'कुनै सेवा भेटिएन।' },
  // Service detail
  requiredDocs: { en: 'Required documents', ne: 'आवश्यक कागजात' },
  eligibility: { en: 'Eligibility', ne: 'योग्यता' },
  fees: { en: 'Fees', ne: 'शुल्क' },
  processSteps: { en: 'Process steps', ne: 'प्रक्रिया चरण' },
  processingTime: { en: 'Processing time', ne: 'प्रशोधन समय' },
  department: { en: 'Department', ne: 'विभाग' },
  officialPortal: { en: 'Official portal', ne: 'आधिकारिक पोर्टल' },
  prepareWithAssistant: { en: 'Prepare with the assistant', ne: 'सहायकसँग तयार गर्नुहोस्' },
  verificationNotice: {
    en: 'This information is general guidance and is being verified. Always follow the official portal.',
    ne: 'यो जानकारी सामान्य मार्गदर्शन हो र पुष्टि हुँदैछ। सधैँ आधिकारिक पोर्टल पालना गर्नुहोस्।',
  },
  // Status badges
  statusVerified: { en: 'Verified', ne: 'पुष्टि भएको' },
  statusNeedsVerification: { en: 'Needs verification', ne: 'पुष्टि चाहियो' },
  statusRejected: { en: 'Rejected', ne: 'अस्वीकृत' },
  statusPilot: { en: 'Pilot', ne: 'पाइलट' },
  statusPlanned: { en: 'Planned', ne: 'योजना' },
  statusPublished: { en: 'Published', ne: 'प्रकाशित' },
  statusArchived: { en: 'Archived', ne: 'संग्रहित' },
  // Footer
  footerTagline: {
    en: 'SahiKadam — citizen guide for Nepal government services.',
    ne: 'सहीकदम — नेपालका सरकारी सेवाका लागि नागरिक सहयोगी।',
  },
  footerNotGov: {
    en: 'Not a government authority. Does not submit forms on your behalf.',
    ne: 'सरकारी निकाय होइन। तपाईंको सट्टा फाराम बुझाउँदैन।',
  },
  footerCopyright: { en: '© SahiKadam. For general guidance only.', ne: '© सहीकदम। सामान्य मार्गदर्शन मात्र।' },
}

// Helper to get a UI string bilingual object by key, then return the active-language string.
export function t(key: keyof typeof UI, lang: Lang): string {
  return pick(UI[key], lang)
}
