import { describe, it, expect } from 'vitest'
import { matchesQuery } from '@/lib/search'
import { parseFieldLines } from '@/components/assistant/form-helper'

const svc = { titleEn: 'Nepal e-Passport', titleNe: 'नेपाल विद्युतीय राहदानी', categoryEn: 'Passport', categoryNe: 'राहदानी', departmentEn: 'Department of Passports', departmentNe: 'राहदानी विभाग' }

describe('matchesQuery', () => {
  it('matches English and Nepali words', () => {
    expect(matchesQuery(svc, 'passport')).toBe(true)
    expect(matchesQuery(svc, 'राहदानी')).toBe(true)
    expect(matchesQuery(svc, 'PASSPORT department')).toBe(true)
    expect(matchesQuery(svc, 'licence')).toBe(false)
    expect(matchesQuery(svc, '   ')).toBe(true)
  })
})

describe('parseFieldLines', () => {
  it('reads required markers and kinds', () => {
    const f = parseFieldLines('Full name*\nMobile number\n\nDate of birth (BS) *\nUpload photo')
    expect(f.map((x) => [x.label, x.kind, x.required])).toEqual([
      ['Full name', 'text', true],
      ['Mobile number', 'tel', false],
      ['Date of birth (BS)', 'date', true],
      ['Upload photo', 'file', false],
    ])
  })
})
