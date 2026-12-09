// SahiKadam Smart Guidance Engine.
// For each form field, produce bilingual "what it means", "example" and
// "before you continue" guidance. Privacy-first: accepts only field metadata.

import type { FormFieldInput } from '@/lib/formEngine'
import type { Confidence } from '@/lib/formEngine'
import { classifyField, normalizeKind } from '@/lib/formEngine'

export interface FieldGuidance {
  id: number
  titleEn: string
  titleNe: string
  whatItMeansEn: string
  whatItMeansNe: string
  exampleEn?: string
  exampleNe?: string
  beforeYouContinueEn: string
  beforeYouContinueNe: string
  required: boolean
  confidence: Confidence
}

export interface GuidanceResult {
  guidance: FieldGuidance[]
  nextStepEn: string
  nextStepNe: string
  limitations: string[]
}

// Per-group guidance text: what it means, example, before you continue.
interface GuidanceContent {
  what: { en: string; ne: string }
  example?: { en: string; ne: string }
  before: { en: string; ne: string }
}

const CONTENT: Record<string, GuidanceContent> = {
  email: {
    what: {
      en: 'The website asks for an email address to send you updates.',
      ne: 'वेबसाइटले इमेल ठेगाना मागेर तपाईंलाई जानकारी पठाउँछ।',
    },
    example: {
      en: 'yourname@example.com',
      ne: 'yourname@example.com',
    },
    before: {
      en: 'Use an email address you can access.',
      ne: 'तपाईंले खोल्न सक्ने इमेल ठेगाना प्रयोग गर्नुहोस्।',
    },
  },
  phone: {
    what: {
      en: 'The website asks for a phone number, usually for OTP verification.',
      ne: 'वेबसाइटले फोन नम्बर माग्छ, प्रायः OTP पुष्टि गर्न।',
    },
    example: {
      en: '+977 98XXXXXXXX',
      ne: '+977 98XXXXXXXX',
    },
    before: {
      en: 'Use a phone number you currently control. Check the country code.',
      ne: 'हाल तपाईंको पहुँचमा रहेको फोन नम्बर प्रयोग गर्नुहोस्। देश कोड जाँच्नुहोस्।',
    },
  },
  date: {
    what: {
      en: 'The website asks for a date. Nepali sites sometimes use Bikram Sambat (BS) and sometimes Gregorian (AD).',
      ne: 'वेबसाइटले मिति माग्छ। नेपाली साइटहरूले कहिले विक्रम संवत् (BS) र कहिले इस्वी संवत् (AD) प्रयोग गर्छन्।',
    },
    example: {
      en: 'BS: 2081-05-15  ·  AD: 2024-08-31',
      ne: 'BS: 2081-05-15  ·  AD: 2024-08-31',
    },
    before: {
      en: 'Check whether the website expects Bikram Sambat (BS) or Gregorian (AD) dates.',
      ne: 'वेबसाइटले विक्रम संवत् (BS) वा इस्वी संवत् (AD) कुन मिति मागेको छ जाँच्नुहोस्।',
    },
  },
  name: {
    what: {
      en: 'The website asks for your name. This is usually matched against your citizenship or identity document.',
      ne: 'वेबसाइटले तपाईंको नाम माग्छ। यो प्रायः तपाईंको नागरिकता वा परिचयपत्रसँग मिलाइन्छ।',
    },
    example: {
      en: 'First name: Ram  ·  Last name: Sharma',
      ne: 'पहिलो नाम: राम  ·  थर: शर्मा',
    },
    before: {
      en: 'Match the spelling on your identity document exactly.',
      ne: 'तपाईंको परिचयपत्रमा भएको हिज्जेसँग ठ्याक्कै मिलाउनुहोस्।',
    },
  },
  location: {
    what: {
      en: 'The website asks for your address: province, district and local level (municipality/rural municipality and ward).',
      ne: 'वेबसाइटले तपाईंको ठेगाना माग्छ: प्रदेश, जिल्ला र स्थानीय तह (नगरपालिका/गाउँपालिका र वडा)।',
    },
    example: {
      en: 'Municipality: Butwal  ·  District: Rupandehi  ·  Province: Lumbini',
      ne: 'नगरपालिका: बुटवल  ·  जिल्ला: रुपन्देही  ·  प्रदेश: लुम्बिनी',
    },
    before: {
      en: 'Choose the correct province, district and local level.',
      ne: 'सही प्रदेश, जिल्ला र स्थानीय तह छान्नुहोस्।',
    },
  },
  identity: {
    what: {
      en: 'The website asks for an identity document number such as citizenship or national ID.',
      ne: 'वेबसाइटले नागरिकता वा राष्ट्रिय परिचयपत्रजस्तो परिचयपत्रको नम्बर माग्छ।',
    },
    example: {
      en: 'Citizenship no: 12-03-04-01234',
      ne: 'नागरिकता नम्बर: 12-03-04-01234',
    },
    before: {
      en: 'Keep the relevant document nearby and match its number exactly.',
      ne: 'सम्बन्धित कागजात नजिकै राख्नुहोस् र नम्बर ठ्याक्कै मिलाउनुहोस्।',
    },
  },
  document: {
    what: {
      en: 'The website asks you to upload a document or photo.',
      ne: 'वेबसाइटले तपाईंलाई कागजात वा फोटो अपलोड गर्न लगाउँछ।',
    },
    example: {
      en: 'Citizenship scan (PDF, JPG), passport photo (JPG, <2MB)',
      ne: 'नागरिकता स्क्यान (PDF, JPG), पासपोर्ट फोटो (JPG, <2MB)',
    },
    before: {
      en: 'Check accepted file types, size limits and photo requirements.',
      ne: 'स्वीकार्य फाइल प्रकार, आकार सीमा र फोटोसम्बन्धी आवश्यकता जाँच्नुहोस्।',
    },
  },
  dropdown: {
    what: {
      en: 'The website gives you a list of choices to pick from.',
      ne: 'वेबसाइटले तपाईंलाई छान्नका लागि विकल्पहरूको सूची दिन्छ।',
    },
    example: {
      en: 'District: Rupandehi  ·  Province: Lumbini',
      ne: 'जिल्ला: रुपन्देही  ·  प्रदेश: लुम्बिनी',
    },
    before: {
      en: 'Read all choices and select the one that matches your situation.',
      ne: 'सबै विकल्प पढेर आफ्नो अवस्थासँग मिल्ने विकल्प छान्नुहोस्।',
    },
  },
  other: {
    what: {
      en: 'This field does not match a recognised type. Read the nearby instruction on the website.',
      ne: 'यो फाँट चिनिएको प्रकारसँग मेल खाँदैन। वेबसाइटको नजिकैको निर्देशन पढ्नुहोस्।',
    },
    before: {
      en: 'Read the nearby help text and enter only the information requested.',
      ne: 'नजिकैको निर्देशन पढेर आधिकारिक फारामले मागेको विवरण मात्र भर्नुहोस्।',
    },
  },
}

function contentFor(label: string, kind: string): GuidanceContent {
  const text = `${label} ${kind || ''}`.toLowerCase()
  const k = normalizeKind(kind)
  if (/email|इमेल/.test(text)) return CONTENT.email
  if (/phone|mobile|सम्पर्क|फोन|मोबाइल/.test(text) || k === 'tel') return CONTENT.phone
  if (/date|birth|मिति|जन्म/.test(text) || k === 'date') return CONTENT.date
  if (/name|नाम|थर/.test(text)) return CONTENT.name
  if (/district|province|municipality|ward|जिल्ला|प्रदेश|पालिका|वडा/.test(text)) return CONTENT.location
  if (/citizenship|national\s?id|identity|नागरिकता|राष्ट्रिय\s?परिचय/.test(text)) return CONTENT.identity
  if (/upload|photo|document|कागजात|फोटो|अपलोड/.test(text)) return CONTENT.document
  if (k === 'dropdown') return CONTENT.dropdown
  return CONTENT.other
}

export function getGuidance(fields: FormFieldInput[]): GuidanceResult {
  const guidance: FieldGuidance[] = fields.map((f) => {
    const groupKey = classifyField(f.label, f.kind)
    const content = contentFor(f.label, f.kind)
    const confidence: Confidence =
      groupKey !== 'other' ? 'high' : f.label && f.label.trim().length > 0 ? 'medium' : 'low'
    const title = f.label && f.label.trim().length > 0 ? f.label.trim() : 'Unnamed field'
    return {
      id: f.id,
      titleEn: title,
      titleNe: title, // label often already bilingual; keep as-is.
      whatItMeansEn: content.what.en,
      whatItMeansNe: content.what.ne,
      exampleEn: content.example?.en,
      exampleNe: content.example?.ne,
      beforeYouContinueEn: content.before.en,
      beforeYouContinueNe: content.before.ne,
      required: !!f.required,
      confidence,
    }
  })

  return {
    guidance,
    nextStepEn:
      'Review the checklist before you continue. Always complete the final step on the official government portal.',
    nextStepNe:
      'अगाडि बढ्नुअघि सूची जाँच्नुहोस्। अन्तिम चरण सधैँ आधिकारिक सरकारी पोर्टलमा पूरा गर्नुहोस्।',
    limitations: [
      'This is general guidance, not official approval.',
      'No entered field values are accepted or stored.',
      'Conditional visibility and multi-page flow are not inferred.',
    ],
  }
}
