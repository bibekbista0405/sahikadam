import { describe, it, expect } from 'vitest'
import { getGuidance } from '@/lib/guidanceEngine'
import type { FormFieldInput } from '@/lib/formEngine'

const mk = (id: number, label: string, kind: string, required = false): FormFieldInput => ({
  id, label, kind, required, disabled: false,
})

describe('guidanceEngine — getGuidance', () => {
  it('returns bilingual guidance for each field', () => {
    const result = getGuidance([
      mk(0, 'Date of birth', 'date', true),
      mk(1, 'Email address', 'email'),
    ])

    expect(result.guidance).toHaveLength(2)
    expect(result.guidance[0].whatItMeansEn).toBeTruthy()
    expect(result.guidance[0].whatItMeansNe).toBeTruthy()
  })

  it('includes Bikram Sambat date guidance for date fields', () => {
    const result = getGuidance([mk(0, 'Date of birth', 'date')])
    expect(result.guidance[0].beforeYouContinueEn).toContain('Bikram Sambat')
    expect(result.guidance[0].exampleEn).toContain('BS')
  })

  it('marks required fields', () => {
    const result = getGuidance([mk(0, 'Full name', 'text', true)])
    expect(result.guidance[0].required).toBe(true)
  })

  it('returns a next-step message', () => {
    const result = getGuidance([])
    expect(result.nextStepEn).toBeTruthy()
    expect(result.nextStepNe).toBeTruthy()
  })

  it('includes limitations array', () => {
    const result = getGuidance([])
    expect(result.limitations).toBeDefined()
    expect(result.limitations.length).toBeGreaterThan(0)
  })
})
