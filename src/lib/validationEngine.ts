// Validation Engine. Pure functions with no I/O: the web assistant runs it in
// the browser so typed values never leave the device. The server endpoint
// calls it with identity numbers disabled.
import type { FormFieldInput } from '@/lib/formEngine'
import { normalizeKind } from '@/lib/formEngine'

export type Severity = 'error' | 'warning'

export interface ValidationIssue {
  fieldId: number
  fieldLabel: string
  code: string
  messageEn: string
  messageNe: string
  severity: Severity
}

export interface FormFieldInputWithOptionalValue extends FormFieldInput {
  value?: string
}

export interface ValidateOptions {
  now?: Date
  // When false, values of citizenship / national ID fields are ignored
  // entirely, including the required check.
  allowIdentityNumbers?: boolean
}

// Digit count of the National Identity Number is not confirmed from an
// official source yet. Set it once verified with DoNIDCR; null disables the
// length check.
export const NATIONAL_ID_DIGIT_COUNT: number | null = null

const DEVANAGARI_DIGITS = '०१२३४५६७८९'

export function normalizeDigits(input: string): string {
  return input.replace(/[०-९]/g, (d) => String(DEVANAGARI_DIGITS.indexOf(d)))
}

const SENSITIVE_KINDS = new Set(['password', 'file', 'hidden', 'otp', 'pin'])
const SENSITIVE_LATIN = /\b(password|passcode|otp|one[-\s]?time|pin|secret|cvv|security code)\b/i
const SENSITIVE_NE = /पासवर्ड|ओटिपी|ओटीपी|गोप्य/

export function isSensitiveField(f: Pick<FormFieldInput, 'kind' | 'label'>): boolean {
  const kind = String(f.kind || '').toLowerCase().trim()
  if (SENSITIVE_KINDS.has(kind)) return true
  const label = String(f.label || '')
  return SENSITIVE_LATIN.test(label) || SENSITIVE_NE.test(label)
}

const CITIZENSHIP_LABEL = /citizenship\s*(certificate\s*)?(no\.?|number|#)|नागरिकता\s*(प्रमाणपत्र\s*)?(नं\.?|नम्बर)/i
const NATIONAL_ID_LABEL = /national\s*id|\bnin\b|राष्ट्रिय\s*परिचय/i

export function isIdentityNumberField(label: string): boolean {
  return CITIZENSHIP_LABEL.test(label) || NATIONAL_ID_LABEL.test(label)
}

// ---------- Dates ----------

export type CalendarHint = 'ad' | 'bs' | null

export function calendarHint(label: string): CalendarHint {
  if (/\bA\.?D\.?(?=\W|$)|gregorian|english date|ई\.?\s?सं|इस्वी/i.test(label)) return 'ad'
  if (/\bB\.?S\.?(?=\W|$)|bikram|vikram|nepali date|वि\.?\s?सं|विक्रम/i.test(label)) return 'bs'
  return null
}

function isLeap(y: number) {
  return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0
}

export function isValidGregorian(y: number, m: number, d: number): boolean {
  if (m < 1 || m > 12 || d < 1) return false
  const days = [31, isLeap(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
  return d <= days[m - 1]
}

export type DateCheck =
  | { ok: true; calendar: 'ad' | 'bs'; ambiguous: boolean }
  | { ok: false; code: 'INVALID_DATE_FORMAT' | 'INVALID_DATE' | 'DATE_OUT_OF_RANGE' }

// BS months have 29–32 days depending on the year; without a sourced
// month-length table we only check the 1–32 bound for BS dates.
export function checkDate(raw: string, hint: CalendarHint, now: Date = new Date()): DateCheck {
  const m = normalizeDigits(raw.trim()).match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/)
  if (!m) return { ok: false, code: 'INVALID_DATE_FORMAT' }
  const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3])
  const nowAd = now.getFullYear()
  const nowBsMax = nowAd + 57
  const adOk = y >= 1900 && y <= nowAd + 30
  const bsOk = y >= 1970 && y <= nowBsMax + 30

  const asAd = (): DateCheck =>
    !adOk ? { ok: false, code: 'DATE_OUT_OF_RANGE' }
      : isValidGregorian(y, mo, d) ? { ok: true, calendar: 'ad', ambiguous: false }
      : { ok: false, code: 'INVALID_DATE' }
  const asBs = (): DateCheck =>
    !bsOk ? { ok: false, code: 'DATE_OUT_OF_RANGE' }
      : mo >= 1 && mo <= 12 && d >= 1 && d <= 32 ? { ok: true, calendar: 'bs', ambiguous: false }
      : { ok: false, code: 'INVALID_DATE' }

  if (hint === 'ad') return asAd()
  if (hint === 'bs') return asBs()
  if (y < 2000) return asAd()
  if (y > nowAd + 1) return asBs()
  // 2000..nowAd+1 is a valid year in both calendars.
  const ad = asAd()
  if (!ad.ok) return asBs()
  return { ok: true, calendar: 'ad', ambiguous: true }
}

// ---------- Phones ----------

const MOBILE_NP = /^(?:\+?977)?9[678]\d{8}$/
// Landline national number: area code + subscriber number, 8 digits total.
const LANDLINE_NP = /^(?:\+?977|0)[1-9]\d{7}$/

export function normalizePhone(raw: string): string {
  return normalizeDigits(raw).replace(/[\s\-().]/g, '')
}

export function isValidNepalPhone(raw: string): boolean {
  const p = normalizePhone(raw)
  return MOBILE_NP.test(p) || LANDLINE_NP.test(p)
}

const EMAIL_RE = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/

// ---------- Engine ----------

function issue(f: FormFieldInputWithOptionalValue, code: string, en: string, ne: string, severity: Severity): ValidationIssue {
  return { fieldId: f.id, fieldLabel: f.label || `field-${f.id}`, code, messageEn: en, messageNe: ne, severity }
}

const DATE_MESSAGES: Record<string, [string, string]> = {
  INVALID_DATE_FORMAT: [
    'Write the date as YYYY-MM-DD, for example 2081-05-15.',
    'मिति YYYY-MM-DD ढाँचामा लेख्नुहोस्, जस्तै २०८१-०५-१५।',
  ],
  INVALID_DATE: [
    'This day does not exist in that month. Check the date on your document.',
    'त्यो महिनामा यो गते हुँदैन। कागजातमा भएको मिति जाँच्नुहोस्।',
  ],
  DATE_OUT_OF_RANGE: [
    'This year looks wrong for the calendar the field asks for.',
    'फाँटले मागेको पात्रोका लागि यो वर्ष मिलेन।',
  ],
}

export function validateFields(
  fields: FormFieldInputWithOptionalValue[],
  options: ValidateOptions = {},
): ValidationIssue[] {
  const now = options.now ?? new Date()
  const allowIds = options.allowIdentityNumbers ?? false
  const out: ValidationIssue[] = []
  if (!Array.isArray(fields)) return out

  for (const f of fields) {
    if (!f || typeof f !== 'object' || isSensitiveField(f)) continue
    const label = String(f.label || '')
    const isId = isIdentityNumberField(label)
    if (isId && !allowIds) continue

    const value = String(f.value ?? '').trim()
    const kind = normalizeKind(f.kind)

    if (f.required && !f.disabled && !value) {
      out.push(issue(f, 'MISSING_REQUIRED', 'This required field is empty.', 'यो अनिवार्य फाँट खाली छ।', 'error'))
      continue
    }
    if (!value) continue

    if (kind === 'email' || /e-?mail|इमेल/i.test(label)) {
      if (!EMAIL_RE.test(value)) {
        out.push(issue(f, 'INVALID_EMAIL', 'This does not look like an email address, for example yourname@example.com.', 'यो इमेल ठेगाना जस्तो देखिएन, जस्तै yourname@example.com।', 'error'))
      }
      continue
    }

    if (kind === 'tel' || /phone|mobile|फोन|मोबाइल/i.test(label)) {
      if (!isValidNepalPhone(value)) {
        out.push(issue(f, 'INVALID_PHONE', 'Use a Nepal mobile number like 98XXXXXXXX or a landline like 01-4XXXXXX.', '९८XXXXXXXX जस्तो मोबाइल वा ०१-४XXXXXX जस्तो ल्यान्डलाइन नम्बर लेख्नुहोस्।', 'error'))
      }
      continue
    }

    if (kind === 'date' || /\bdate\b|\bdob\b|मिति/i.test(label)) {
      const r = checkDate(value, calendarHint(label), now)
      if (!r.ok) {
        const [en, ne] = DATE_MESSAGES[r.code]
        out.push(issue(f, r.code, en, ne, 'error'))
      } else if (r.ambiguous) {
        out.push(issue(f, 'DATE_CALENDAR_AMBIGUOUS', 'This year exists in both BS and AD. Make sure you used the calendar the form asks for.', 'यो वर्ष BS र AD दुवैमा हुन्छ। फारामले मागेकै पात्रो प्रयोग गर्नुभयो कि जाँच्नुहोस्।', 'warning'))
      }
      continue
    }

    if (isId) {
      const digits = normalizeDigits(value)
      if (CITIZENSHIP_LABEL.test(label)) {
        if (!/^[0-9][0-9\-/\s]*[0-9]$/.test(digits) || digits.replace(/\D/g, '').length < 3) {
          out.push(issue(f, 'CITIZENSHIP_UNUSUAL', 'Citizenship numbers contain digits with dashes or slashes. Copy it exactly from your certificate.', 'नागरिकता नम्बरमा अंक र ड्यास वा स्ल्यास हुन्छन्। प्रमाणपत्रबाट ठ्याक्कै सार्नुहोस्।', 'warning'))
        }
      } else {
        const bare = digits.replace(/[\s-]/g, '')
        const badChars = !/^\d+$/.test(bare)
        const badLen = NATIONAL_ID_DIGIT_COUNT !== null && bare.length !== NATIONAL_ID_DIGIT_COUNT
        if (badChars || badLen) {
          out.push(issue(f, 'NATIONAL_ID_UNUSUAL', 'The national ID number should contain digits only. Copy it exactly from your card.', 'राष्ट्रिय परिचयपत्र नम्बरमा अंक मात्र हुन्छ। कार्डबाट ठ्याक्कै सार्नुहोस्।', 'warning'))
        }
      }
      continue
    }

    if (/name|नाम|थर/i.test(label) && !/user\s?name|login/i.test(label) && (kind === 'text' || kind === 'unknown')) {
      if (/\d/.test(normalizeDigits(value))) {
        out.push(issue(f, 'NAME_CONTAINS_DIGITS', 'Names do not usually contain numbers. Check the spelling.', 'नाममा सामान्यतया अंक हुँदैन। हिज्जे जाँच्नुहोस्।', 'warning'))
      }
    }
  }

  const permanent = fields.find((f) => f && /permanent|स्थायी/i.test(String(f.label)) && /address|ठेगाना/i.test(String(f.label)))
  const temporary = fields.find((f) => f && /temporary|अस्थायी/i.test(String(f.label)) && /address|ठेगाना/i.test(String(f.label)))
  const pv = String(permanent?.value ?? '').trim().toLowerCase()
  const tv = String(temporary?.value ?? '').trim().toLowerCase()
  if (permanent && pv && pv === tv) {
    out.push(issue(permanent, 'DUPLICATE_ADDRESS', 'Permanent and temporary addresses are the same. That is fine if you live at your permanent address.', 'स्थायी र अस्थायी ठेगाना एउटै छ। स्थायी ठेगानामै बस्नुहुन्छ भने ठिक छ।', 'warning'))
  }

  return out
}
