import { describe, it, expect } from 'vitest'
import { understandForm, classifyField, classifyPage } from '@/lib/formEngine'
import { compileRuleSet, BUILTIN_RULESET } from '@/lib/rules/engine'

const f = (id: number, label: string, kind = 'text') => ({ id, label, kind, required: false, disabled: false })

describe('classifyField', () => {
  it.each([
    ['Full name', 'name'],
    ['Mobile number', 'contact'],
    ['जन्म मिति', 'date'],
    ['Citizenship number', 'identity'],
    ['नागरिकता नम्बर', 'identity'],
    ['Upload citizenship', 'document'],
    ['Citizenship issue date', 'date'],
    ['Username', 'other'],
    ['Municipality name', 'location'],
    ['Ward number', 'location'],
    ['Birth place district', 'location'],
    ['Random field', 'other'],
  ])('%s → %s', (label, key) => {
    expect(classifyField(label, 'text')).toBe(key)
  })

  it('falls back to kind when the label says nothing', () => {
    expect(classifyField('', 'tel')).toBe('contact')
    expect(classifyField('Field 7', 'file')).toBe('document')
  })
})

describe('understandForm', () => {
  it('groups fields and keeps ids', () => {
    const r = understandForm([f(0, 'Full name'), f(1, 'Mobile number', 'tel'), f(2, 'जन्म मिति', 'date')])
    expect(r.fields.map((x) => x.groupKey)).toEqual(['name', 'contact', 'date'])
    expect(r.groups.find((g) => g.key === 'name')?.fieldIds).toEqual([0])
    expect(r.rulesVersion).toMatch(/^[0-9a-f]{8}$/)
  })

  it('confidence reflects how a field was matched', () => {
    const r = understandForm([f(0, 'Email'), f(1, '', 'tel'), f(2, ''), f(3, 'Something')])
    expect(r.fields.map((x) => x.confidence)).toEqual(['high', 'medium', 'low', 'medium'])
  })

  it('uses a custom rule set', () => {
    const custom = compileRuleSet({
      version: 'x', source: 'database',
      rules: [{ ...BUILTIN_RULESET.rules[0], key: 'service', include: 'blood group', order: 1 }],
    })
    expect(understandForm([f(0, 'Blood group')], custom).fields[0].groupKey).toBe('service')
  })

  it('skips rules whose pattern does not compile', () => {
    const custom = compileRuleSet({
      version: 'x', source: 'database',
      rules: [{ ...BUILTIN_RULESET.rules[0], key: 'name', include: '(unclosed', order: 1 }],
    })
    expect(understandForm([f(0, 'Name')], custom).fields[0].groupKey).toBe('other')
  })
})

describe('classifyPage', () => {
  it('detects passport pages', () => {
    expect(classifyPage([f(0, 'Passport type')])).toBe('passport')
    expect(classifyPage([f(0, 'Zip')], 'Unrelated page')).toBe('general')
  })
})
