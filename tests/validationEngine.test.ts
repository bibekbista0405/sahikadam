import { describe, it, expect } from 'vitest'
import { validateFields, checkDate, isValidNepalPhone, normalizeDigits, isSensitiveField } from '@/lib/validationEngine'

const NOW = new Date('2026-12-10T00:00:00Z')
const one = (label: string, kind: string, value: string, opts = {}) =>
  validateFields([{ id: 0, label, kind, required: false, disabled: false, value }], { now: NOW, ...opts }).map((i) => i.code)

describe('normalizeDigits', () => {
  it('maps Devanagari digits', () => expect(normalizeDigits('२०८१-०५-१५')).toBe('2081-05-15'))
})

describe('checkDate', () => {
  it('rejects impossible Gregorian dates', () => expect(checkDate('2024-02-31', 'ad', NOW)).toEqual({ ok: false, code: 'INVALID_DATE' }))
  it('accepts leap day', () => expect(checkDate('2024-02-29', 'ad', NOW).ok).toBe(true))
  it('treats far-future years as BS', () => expect(checkDate('2081-05-15', null, NOW)).toEqual({ ok: true, calendar: 'bs', ambiguous: false }))
  it('accepts Devanagari BS dates', () => expect(checkDate('२०८१-०५-१५', 'bs', NOW).ok).toBe(true))
  it('flags overlapping years as ambiguous', () => expect(checkDate('2020-01-01', null, NOW)).toEqual({ ok: true, calendar: 'ad', ambiguous: true }))
  it('rejects BS day 33', () => expect(checkDate('2081-01-33', 'bs', NOW)).toEqual({ ok: false, code: 'INVALID_DATE' }))
  it('rejects garbage', () => expect(checkDate('15/05/2081', null, NOW)).toEqual({ ok: false, code: 'INVALID_DATE_FORMAT' }))
})

describe('phones', () => {
  it.each(['9812345678', '+977 981-234-5678', '+977 1 4123456', '01-4123456', '061-123456', '९८१२३४५६७८'])('%s is valid', (p) =>
    expect(isValidNepalPhone(p)).toBe(true))
  it.each(['12345', '9512345678', '+1 415 555 0100'])('%s is invalid', (p) => expect(isValidNepalPhone(p)).toBe(false))
})

describe('sensitive fields', () => {
  it('matches whole words only', () => {
    expect(isSensitiveField({ label: 'Shipping address', kind: 'text' })).toBe(false)
    expect(isSensitiveField({ label: 'Enter OTP', kind: 'text' })).toBe(true)
    expect(isSensitiveField({ label: 'पासवर्ड', kind: 'text' })).toBe(true)
  })
})

describe('validateFields', () => {
  it('requires required fields', () => {
    expect(validateFields([{ id: 0, label: 'Name', kind: 'text', required: true, disabled: false, value: ' ' }], { now: NOW })[0].code).toBe('MISSING_REQUIRED')
  })
  it('date with AD hint in label', () => expect(one('Date of birth (AD)', 'date', '2024-02-31')).toEqual(['INVALID_DATE']))
  it('label containing "ad" is not an AD hint', () => expect(one('Address date', 'date', '2081-01-01')).toEqual([]))
  it('ambiguous year warns', () => expect(one('Date of birth', 'date', '2010-04-04')).toEqual(['DATE_CALENDAR_AMBIGUOUS']))
  it('ignores identity numbers unless allowed', () => {
    expect(one('Citizenship number', 'text', 'abc')).toEqual([])
    expect(one('Citizenship number', 'text', 'abc', { allowIdentityNumbers: true })).toEqual(['CITIZENSHIP_UNUSUAL'])
    expect(one('Citizenship number', 'text', '27-01-75-12345', { allowIdentityNumbers: true })).toEqual([])
    expect(one('Citizenship number', 'text', '123/456', { allowIdentityNumbers: true })).toEqual([])
  })
  it('national id accepts dashes', () => expect(one('National ID', 'text', '123-456-7890', { allowIdentityNumbers: true })).toEqual([]))
  it('username with digits is not a name', () => expect(one('Username', 'text', 'sita99')).toEqual([]))
  it('name with digits warns', () => expect(one('First name', 'text', 'S1ta')).toEqual(['NAME_CONTAINS_DIGITS']))
  it('skips sensitive values', () => expect(one('Password', 'password', 'x')).toEqual([]))
  it('detects identical permanent and temporary address', () => {
    const r = validateFields([
      { id: 0, label: 'Permanent address', kind: 'text', required: false, disabled: false, value: 'Butwal-5' },
      { id: 1, label: 'Temporary address', kind: 'text', required: false, disabled: false, value: 'butwal-5' },
    ], { now: NOW })
    expect(r.map((i) => i.code)).toEqual(['DUPLICATE_ADDRESS'])
  })
})
