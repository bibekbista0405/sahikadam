import { describe, it, expect } from 'vitest'
import { getGuidance } from '@/lib/guidanceEngine'

const f = (id: number, label: string, kind = 'text', required = false) => ({ id, label, kind, required, disabled: false })

describe('getGuidance', () => {
  it('returns bilingual guidance with checks for every field', () => {
    const r = getGuidance([f(0, 'Email', 'email', true), f(1, 'Ward', 'dropdown')])
    expect(r.guidance).toHaveLength(2)
    for (const g of r.guidance) {
      expect(g.whatItMeansEn).toBeTruthy()
      expect(g.whatItMeansNe).toBeTruthy()
      expect(g.checksEn.length).toBeGreaterThan(0)
    }
    expect(r.guidance[0].required).toBe(true)
    expect(r.guidance[0].exampleEn).toBe('yourname@example.com')
    expect(r.guidance[1].groupKey).toBe('location')
  })

  it('identity fields carry no example number', () => {
    expect(getGuidance([f(0, 'Citizenship number')]).guidance[0].exampleEn).toBeUndefined()
  })
})
