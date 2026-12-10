// SahiKadam Form Understanding Engine.
// Privacy-first: accepts ONLY field metadata (label, kind, required, options).
// NEVER reads field values, passwords, OTPs, file contents or citizenship numbers.

export type FieldKind =
  | 'text'
  | 'email'
  | 'tel'
  | 'date'
  | 'dropdown'
  | 'textarea'
  | 'number'
  | 'checkbox'
  | 'radio'
  | 'url'
  | 'long text'
  | 'unknown'

export type GroupKey =
  | 'identity'
  | 'contact'
  | 'date'
  | 'document'
  | 'name'
  | 'location'
  | 'service'
  | 'other'

export type Confidence = 'high' | 'medium' | 'low'

export interface FormFieldInput {
  id: number
  label: string
  kind: string // text, email, tel, date, dropdown, textarea, etc.
  required: boolean
  disabled: boolean
  options?: string[]
}

export interface UnderstoodField extends FormFieldInput {
  groupKey: GroupKey
  groupTitleEn: string
  groupTitleNe: string
  explanationEn: string
  explanationNe: string
  confidence: Confidence
}

export interface FieldGroup {
  key: GroupKey
  titleEn: string
  titleNe: string
  fieldIds: number[]
}

export interface UnderstandResult {
  groups: FieldGroup[]
  fields: UnderstoodField[]
  limitations: string[]
}

// Built-in bilingual keyword rules for grouping.
// Format: [groupKey, regex pattern]
const GROUP_PATTERNS: ReadonlyArray<readonly [GroupKey, RegExp]> = [
  ['identity', /citizenship|national\s?id|identity|नागरिकता|राष्ट्रिय\s?परिचय|परिचयपत्र/i],
  ['contact', /phone|mobile|email|address|contact|सम्पर्क|फोन|मोबाइल|इमेल|ठेगाना/i],
  ['date', /date|dob|birth|मिति|जन्म/i],
  ['document', /upload|document|photo|attachment|कागजात|फोटो|अपलोड/i],
  ['name', /name|नाम|थर/i],
  ['location', /district|province|municipality|ward|जिल्ला|प्रदेश|पालिका|वडा/i],
  ['service', /service|purpose|सेवा|प्रयोजन/i],
]

export const GROUP_TITLES: Record<GroupKey, { en: string; ne: string }> = {
  identity: { en: 'Identity details', ne: 'परिचय विवरण' },
  contact: { en: 'Contact details', ne: 'सम्पर्क विवरण' },
  date: { en: 'Dates', ne: 'मिति' },
  document: { en: 'Supporting documents', ne: 'सहायक कागजात' },
  name: { en: 'Name details', ne: 'नामसम्बन्धी विवरण' },
  location: { en: 'Location', ne: 'ठेगाना' },
  service: { en: 'Application purpose', ne: 'आवेदनको प्रयोजन' },
  other: { en: 'Other information', ne: 'अन्य विवरण' },
}

export const GROUP_EXPLANATIONS: Record<GroupKey, { en: string; ne: string }> = {
  identity: {
    en: 'These fields ask for identity document numbers. Match the spelling and number exactly.',
    ne: 'यी फाँटहरूले परिचयपत्रको नम्बर माग्छन्। हिज्जे र नम्बर ठ्याक्कै मिलाउनुहोस्।',
  },
  contact: {
    en: 'Use contact details you can currently access.',
    ne: 'हाल प्रयोग गर्न सक्ने सम्पर्क विवरण राख्नुहोस्।',
  },
  date: {
    en: 'Follow the date format shown by the government website.',
    ne: 'सरकारी वेबसाइटले देखाएको मिति ढाँचा पालना गर्नुहोस्।',
  },
  document: {
    en: 'Check the accepted file type and size before selecting a document.',
    ne: 'कागजात छान्नुअघि स्वीकार्य फाइल प्रकार र आकार जाँच्नुहोस्।',
  },
  name: {
    en: 'Match the name exactly with your supporting document.',
    ne: 'सहायक कागजातमा भएको नामसँग ठ्याक्कै मिलाउनुहोस्।',
  },
  location: {
    en: 'Choose the correct province, district and local level where requested.',
    ne: 'मागिएको ठाउँमा सही प्रदेश, जिल्ला र स्थानीय तह छान्नुहोस्।',
  },
  service: {
    en: 'Read the available choices and select the one that matches your request.',
    ne: 'उपलब्ध विकल्प पढेर आफ्नो अनुरोधसँग मिल्ने विकल्प छान्नुहोस्।',
  },
  other: {
    en: 'Read the nearby instruction before entering information.',
    ne: 'विवरण भर्नुअघि नजिकैको निर्देशन पढ्नुहोस्।',
  },
}

const MAX_FIELDS = 100

const LIMITATIONS = [
  'Conditional visibility and multi-page flow are not inferred.',
  'No entered field values are accepted or stored.',
  'Field grouping is based on label and kind, not the underlying schema.',
]

export function classifyField(label: string, kind: string): GroupKey {
  const text = `${label} ${kind || ''}`.toLowerCase()
  for (const [groupKey, pattern] of GROUP_PATTERNS) {
    if (pattern.test(text)) return groupKey
  }
  return 'other'
}

export function confidenceFor(groupKey: GroupKey, label: string): Confidence {
  if (groupKey !== 'other') return 'high'
  if (label && label.trim().length > 0) return 'medium'
  return 'low'
}

// Normalize a kind string to a FieldKind.
export function normalizeKind(kind: string): FieldKind {
  const k = String(kind || '').toLowerCase().trim()
  if (k === 'long text') return 'long text'
  if (['select', 'dropdown', 'combobox'].includes(k)) return 'dropdown'
  if (['textarea', 'multiline'].includes(k)) return 'textarea'
  if (['tel', 'phone', 'mobile'].includes(k)) return 'tel'
  if (['email', 'mail'].includes(k)) return 'email'
  if (['date', 'datetime', 'datetime-local', 'time'].includes(k)) return 'date'
  if (['number', 'numeric'].includes(k)) return 'number'
  if (['url', 'website'].includes(k)) return 'url'
  if (['checkbox'].includes(k)) return 'checkbox'
  if (['radio'].includes(k)) return 'radio'
  if (['text', 'string', 'input'].includes(k)) return 'text'
  return 'unknown'
}

// Understand a list of fields: group, classify, explain.
// Privacy-first: never accepts values.
export function understandForm(fields: FormFieldInput[]): UnderstandResult {
  const limited = fields.slice(0, MAX_FIELDS)
  const understood: UnderstoodField[] = limited.map((f) => {
    const groupKey = classifyField(f.label, f.kind)
    const titles = GROUP_TITLES[groupKey]
    const explanations = GROUP_EXPLANATIONS[groupKey]
    return {
      ...f,
      groupKey,
      groupTitleEn: titles.en,
      groupTitleNe: titles.ne,
      explanationEn: explanations.en,
      explanationNe: explanations.ne,
      confidence: confidenceFor(groupKey, f.label),
    }
  })

  // Build groups in a stable order.
  const order: GroupKey[] = ['identity', 'contact', 'date', 'document', 'name', 'location', 'service', 'other']
  const groups: FieldGroup[] = order
    .map((key) => ({
      key,
      titleEn: GROUP_TITLES[key].en,
      titleNe: GROUP_TITLES[key].ne,
      fieldIds: understood.filter((f) => f.groupKey === key).map((f) => f.id),
    }))
    .filter((g) => g.fieldIds.length > 0)

  return { groups, fields: understood, limitations: LIMITATIONS }
}

// Classify a page into a service category using bilingual keyword rules.
// Returns a category slug such as "passport", "identity", "transport", "tax",
// "education", "business", "land", "social", "labour", "citizenship", or "general".
export function classifyPage(fields: FormFieldInput[], contextText = ''): string {
  const words =
    fields.map((f) => f.label).join(' ').toLowerCase() +
    ' ' +
    String(contextText || '').toLowerCase()
  const rules: ReadonlyArray<readonly [string, RegExp]> = [
    ['passport', /passport|राहदानी/],
    ['identity', /national\s?id|identity\s?card|राष्ट्रिय\s?परिचय/],
    ['citizenship', /citizenship|नागरिकता/],
    ['transport', /licen[cs]e|driving|सवारी|चालक/],
    ['tax', /\bpan\b|tax|vat|करदाता|स्थायी\s?लेखा/],
    ['education', /school|college|university|exam|शिक्षा|विद्यार्थी|परीक्षा/],
    ['business', /company|business|firm|industry|कम्पनी|व्यवसाय/],
    ['land', /land|property|plot|जग्गा|कित्ता|मालपोत/],
    ['social', /social\s?security|allowance|सामाजिक\s?सुरक्षा|भत्ता/],
    ['labour', /labour|labor|employment|worker|श्रम|रोजगार/],
    ['immigration', /visa|immigration|आप्रवासन|भिसा/],
  ]
  for (const [cat, pattern] of rules) {
    if (pattern.test(words)) return cat
  }
  return 'general'
}
