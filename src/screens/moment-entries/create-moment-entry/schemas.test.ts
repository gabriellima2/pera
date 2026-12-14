import { OTHER_SITUATION_VALUE } from '@/constants/other-situation'
import { createMomentEntrySchema } from '@/screens/moment-entries/create-moment-entry/schemas'

describe('createMomentEntrySchema', () => {
  const baseValid = {
    emotion: 'happy',
    situationId: 'sit-1',
    situationDescription: '',
    rememberDate: false,
    date: '',
    notes: '  Alguma nota  ',
  }

  it('passes with valid standard situation and trims fields', () => {
    const result = createMomentEntrySchema.safeParse(baseValid)
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.notes).toBe('Alguma nota')
    }
  })

  it('fails when emotion or situationId is empty', () => {
    const result = createMomentEntrySchema.safeParse({
      ...baseValid,
      emotion: '  ',
      situationId: '',
    })
    expect(result.success).toBe(false)
    if (!result.success) {
      const paths = result.error.issues.map((i) => i.path[0])
      expect(paths).toEqual(['emotion', 'situationId'])
    }
  })

  it('requires situationDescription when situationId is "other"', () => {
    const invalid = createMomentEntrySchema.safeParse({
      ...baseValid,
      situationId: OTHER_SITUATION_VALUE,
      situationDescription: '   ',
    })
    expect(invalid.success).toBe(false)
    if (!invalid.success) {
      expect(invalid.error.issues[0].path).toEqual(['situationDescription'])
    }

    const valid = createMomentEntrySchema.safeParse({
      ...baseValid,
      situationId: OTHER_SITUATION_VALUE,
      situationDescription: 'Descrição customizada',
    })
    expect(valid.success).toBe(true)
  })

  it('requires date when rememberDate is true', () => {
    const invalid = createMomentEntrySchema.safeParse({
      ...baseValid,
      rememberDate: true,
      date: '   ',
    })
    expect(invalid.success).toBe(false)
    if (!invalid.success) {
      expect(invalid.error.issues[0].path).toEqual(['date'])
    }

    const valid = createMomentEntrySchema.safeParse({
      ...baseValid,
      rememberDate: true,
      date: '2026-12-14',
    })
    expect(valid.success).toBe(true)
  })
})
