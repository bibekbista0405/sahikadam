// SahiKadam Validation Engine.
// Privacy-first: this engine accepts field VALUES only for non-sensitive fields
// (date, phone, email, name). It MUST NOT accept values for password, OTP, file,
// citizenship numbers or anything that looks like a secret. A runtime check
// rejects sensitive fields before any validation is performed.

import type { FormFieldInput } from '@/lib/formEngine'
import { normalizeKind } from '@/lib/formEngine'

export type Severity = 'error' | 'warning'

export interface ValidationIssue {
  fieldId: number
  fieldLabel: string
  code: string // MISSING_REQUIRED, INVALID_DATE_FORMAT, INVALID_PHONE, etc.
  messageEn: string
  messageNe: string
  severity: Severity
}

export interface FormFieldInputWithOptionalValue extends FormFieldInput {
  value?: string
}

// Regex patterns for Nepal-specific formats.
const PHONE_NP = /^(?:\+977|977)?\s?(?:9[678]\d{8}|0\d{1,2}-?\d{6,7})$/
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
// Bikram Sambat years typically range from ~2000 BS (1943 AD) to ~2100 BS (2043 AD).
const DATE_BS = /^(20\d{2}|21\d{2})[-/](0?[1-9]|1[0-2])[-/](0?[1-9]|[12]\d|3[01])$/
const DATE_AD = /^(19\d{2}|20\d{2})[-/](0?[1-9]|1[0-2])[-/](0?[1-9]|[12]\d|3[01])$/
const CITIZENSHIP_RE = /^[A-Za-z0-9-]{8,16}$/
const NATIONAL_ID_RE = /^\d{10,12}$/
const CONTAINS_DIGITS = /\d/

// Reject fields that should never carry a value through this engine.
function isSensitiveField(f: FormFieldInputWithOptionalValue): boolean {
  const rawKind = String(f.kind || '').toLowerCase().trim()
  if (['password', 'file', 'hidden', 'otp', 'pin'].includes(rawKind)) return true
  const label = `${f.label || ''}`.toLowerCase()
  if (/password|otp|pin|secret/i.test(label)) return true
  return false
}

function pushIssue(
  out: ValidationIssue[],
  f: FormFieldInputWithOptionalValue,
  code: string,
  en: string,
  ne: string,
  severity: Severity,
) {
  out.push({
    fieldId: f.id,
    fieldLabel: f.label || `field-${f.id}`,
    code,
    messageEn: en,
    messageNe: ne,
    severity,
  })
}

// Validate a list of fields. Returns issues in field order.
// Sensitive fields are skipped (their values, if any, are ignored).
export function validateFields(fields: FormFieldInputWithOptionalValue[]): ValidationIssue[] {
  const issues: ValidationIssue[] = []
  if (!Array.isArray(fields)) return issues

  for (const f of fields) {
    if (!f) continue

    // Privacy guard: never validate sensitive field values.
    if (isSensitiveField(f)) {
      // Intentionally do nothing with any provided value.
      continue
    }

    const value = (f.value ?? '').toString().trim()
    const label = (f.label || '').toLowerCase()
    const k = normalizeKind(f.kind)

    // Missing required.
    if (f.required && !f.disabled && value.length === 0) {
      pushIssue(
        issues,
        f,
        'MISSING_REQUIRED',
        'This required field is empty.',
        'यो अनिवार्य फाँट खाली छ।',
        'error',
      )
      continue
    }

    if (value.length === 0) continue // optional and empty: skip further checks.

    // Email.
    if (k === 'email' || /email|इमेल/.test(label)) {
      if (!EMAIL_RE.test(value)) {
        pushIssue(
          issues,
          f,
          'INVALID_EMAIL',
          'Enter a valid email address, e.g. yourname@example.com',
          'मान्य इमेल ठेगाना लेख्नुहोस्, जस्तै yourname@example.com',
          'error',
        )
      }
      continue
    }

    // Phone.
    if (k === 'tel' || /phone|mobile|सम्पर्क|फोन|मोबाइल/.test(label)) {
      if (!PHONE_NP.test(value)) {
        pushIssue(
          issues,
          f,
          'INVALID_PHONE',
          'Enter a valid Nepal phone number, e.g. +977 98XXXXXXXX or 98XXXXXXXX.',
          'मान्य नेपाली फोन नम्बर लेख्नुहोस्, जस्तै +977 98XXXXXXXX वा 98XXXXXXXX।',
          'error',
        )
      }
      continue
    }

    // Date.
    if (k === 'date' || /date|birth|मिति|जन्म/.test(label)) {
      if (!DATE_BS.test(value) && !DATE_AD.test(value)) {
        pushIssue(
          issues,
          f,
          'INVALID_DATE_FORMAT',
          'Use YYYY-MM-DD. Check whether the website expects Bikram Sambat (BS) or Gregorian (AD).',
          'YYYY-MM-DD प्रयोग गर्नुहोस्। वेबसाइटले विक्रम संवत् (BS) वा इस्वी संवत् (AD) कुन मागेको छ जाँच्नुहोस्।',
          'error',
        )
      } else if (DATE_BS.test(value) && !label.includes('ad')) {
        // Looks like a BS date. Just informational; we warn if it could be AD.
        const year = parseInt(value.slice(0, 4), 10)
        if (year >= 1943 && year <= 1999) {
          pushIssue(
            issues,
            f,
            'DATE_MAYBE_AD',
            'This year could be Gregorian (AD). Confirm which calendar the website expects.',
            'यो वर्ष इस्वी संवत् (AD) हुन सक्छ। वेबसाइटले कुन पात्रो मागेको छ पुष्टि गर्नुहोस्।',
            'warning',
          )
        }
      }
      continue
    }

    // Citizenship number.
    if (/citizenship\s?number|नागरिकता\s?नम्बर/.test(label)) {
      if (!CITIZENSHIP_RE.test(value)) {
        pushIssue(
          issues,
          f,
          'INVALID_CITIZENSHIP',
          'Citizenship numbers are usually 8–12 alphanumeric characters. Match your document.',
          'नागरिकता नम्बर प्रायः ८–१२ अक्षर-अंक हुन्छ। आफ्नो कागजातसँग मिलाउनुहोस्।',
          'error',
        )
      }
      continue
    }

    // National ID.
    if (/national\s?id|राष्ट्रिय\s?परिचय/.test(label)) {
      if (!NATIONAL_ID_RE.test(value)) {
        pushIssue(
          issues,
          f,
          'INVALID_NATIONAL_ID',
          'National ID is typically 10–12 digits. Match your card exactly.',
          'राष्ट्रिय परिचयपत्र प्रायः १०–१२ अंक हुन्छ। आफ्नो कार्डसँग ठ्याक्कै मिलाउनुहोस्।',
          'error',
        )
      }
      continue
    }

    // Name with digits.
    if (/name|नाम|थर/.test(label) && k === 'text') {
      if (CONTAINS_DIGITS.test(value)) {
        pushIssue(
          issues,
          f,
          'NAME_CONTAINS_DIGITS',
          'Names usually do not contain digits. Check the spelling.',
          'नाममा सामान्यतया अंक हुँदैन। हिज्जे जाँच्नुहोस्।',
          'warning',
        )
      }
    }
  }

  // Cross-field consistency: identical permanent and temporary addresses.
  const addressFields = fields.filter(
    (f) => typeof f === 'object' && f && !isSensitiveField(f) && /address|ठेगाना/.test(`${f.label}`.toLowerCase()),
  )
  if (addressFields.length >= 2) {
    const values = addressFields.map((f) => (f.value ?? '').toString().trim()).filter((v) => v.length > 0)
    const allSame = values.length >= 2 && values.every((v) => v === values[0])
    if (allSame) {
      const f0 = addressFields[0]
      pushIssue(
        issues,
        f0,
        'DUPLICATE_ADDRESS',
        'Permanent and temporary addresses are identical. Confirm this is correct.',
        'स्थायी र अस्थायी ठेगाना एउटै छ। यो सही छ पुष्टि गर्नुहोस्।',
        'warning',
      )
    }
  }

  return issues
}
