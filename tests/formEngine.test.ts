import { describe, it, expect } from 'vitest'
import { understandForm, classifyField } from '@/lib/formEngine'

describe('formEngine — understandForm', () => {
  it('groups fields by bilingual keyword matching', () => {
    const result = understandForm([
      { id: 0, label: 'Full name', kind: 'text', required: true, disabled: false },
      { id: 1, label: 'Mobile number', kind: 'tel', required: false, disabled: false },
      { id: 2, label: 'जन्म मिति', kind: 'date', required: false, disabled: false },
    ])

    expect(result.fields).toHaveLength(3)
    expect(result.fields[0].groupKey).toBe('name')
    expect(result.fields[1].groupKey).toBe('contact')
    expect(result.fields[2].groupKey).toBe('date')
  })

  it('assigns high confidence for matched fields', () => {
    const result = understandForm([
      { id: 0, label: 'Citizenship number', kind: 'text', required: false, disabled: false },
    ])
    expect(result.fields[0].confidence).toBe('high')
    expect(result.fields[0].groupKey).toBe('identity')
  })

  it('includes bilingual explanations', () => {
    const result = understandForm([
      { id: 0, label: 'Email', kind: 'email', required: false, disabled: false },
    ])
    expect(result.fields[0].explanationEn).toBeTruthy()
    expect(result.fields[0].explanationNe).toBeTruthy()
  })

  it('includes limitations array', () => {
    const result = understandForm([])
    expect(result.limitations).toBeDefined()
    expect(result.limitations.length).toBeGreaterThan(0)
  })

  it('creates groups from fields', () => {
    const result = understandForm([
      { id: 0, label: 'Full name', kind: 'text', required: false, disabled: false },
      { id: 1, label: 'Email', kind: 'email', required: false, disabled: false },
    ])
    expect(result.groups.length).toBeGreaterThan(0)
    expect(result.groups.some(g => g.key === 'name')).toBe(true)
    expect(result.groups.some(g => g.key === 'contact')).toBe(true)
  })
})

describe('formEngine — classifyField', () => {
  it('classifies identity fields', () => {
    expect(classifyField('Citizenship number', 'text')).toBe('identity')
    expect(classifyField('नागरिकता', 'text')).toBe('identity')
  })

  it('classifies contact fields', () => {
    expect(classifyField('Phone', 'tel')).toBe('contact')
    expect(classifyField('Email address', 'email')).toBe('contact')
  })

  it('classifies date fields', () => {
    expect(classifyField('Date of birth', 'date')).toBe('date')
    expect(classifyField('जन्म मिति', 'date')).toBe('date')
  })

  it('returns other for unknown labels', () => {
    expect(classifyField('Random field', 'text')).toBe('other')
  })
})
