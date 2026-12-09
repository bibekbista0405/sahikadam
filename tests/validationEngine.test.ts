import { describe, it, expect } from 'vitest'
import { validateFields } from '@/lib/validationEngine'
import type { FormFieldInputWithOptionalValue } from '@/lib/validationEngine'

const mk = (id: number, label: string, kind: string, value?: string, required = false): FormFieldInputWithOptionalValue => ({
  id, label, kind, required, disabled: false, value,
})

describe('validationEngine — validateFields', () => {
  it('flags missing required fields', () => {
    const issues = validateFields([mk(0, 'Full name', 'text', '', true)])
    expect(issues.some(i => i.code === 'MISSING_REQUIRED')).toBe(true)
  })

  it('validates Nepal phone format', () => {
    const issues = validateFields([mk(0, 'Phone', 'tel', '123')])
    expect(issues.some(i => i.code === 'INVALID_PHONE')).toBe(true)
  })

  it('accepts valid Nepal phone', () => {
    const issues = validateFields([mk(0, 'Phone', 'tel', '9841234567')])
    expect(issues.some(i => i.code === 'INVALID_PHONE')).toBe(false)
  })

  it('validates email format', () => {
    const issues = validateFields([mk(0, 'Email', 'email', 'invalid')])
    expect(issues.some(i => i.code === 'INVALID_EMAIL')).toBe(true)
  })

  it('accepts valid email', () => {
    const issues = validateFields([mk(0, 'Email', 'email', 'user@example.com')])
    expect(issues.some(i => i.code === 'INVALID_EMAIL')).toBe(false)
  })

  it('returns bilingual error messages', () => {
    const issues = validateFields([mk(0, 'Email', 'email', 'bad')])
    const emailIssue = issues.find(i => i.code === 'INVALID_EMAIL')
    expect(emailIssue?.messageEn).toBeTruthy()
    expect(emailIssue?.messageNe).toBeTruthy()
  })
})
