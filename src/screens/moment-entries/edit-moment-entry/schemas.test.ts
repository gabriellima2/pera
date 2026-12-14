import { OTHER_SITUATION_VALUE } from '@/constants/other-situation'
import { momentEntryFormSchema } from '@/screens/moment-entries/edit-moment-entry/schemas'

describe('momentEntryFormSchema', () => {
  const baseValid = {
    emotion: 'calm',
    situationId: 'sit-1',
    situationDescription: '',
    rememberDate: false,
    date: '',
    notes: '',
  }

  it('passes with valid data including "other" situation and remembered date', () => {
    expect(momentEntryFormSchema.safeParse(baseValid).success).toBe(true)
    expect(
      momentEntryFormSchema.safeParse({
        ...baseValid,
        situationId: OTHER_SITUATION_VALUE,
        situationDescription: 'Descrição customizada',
        rememberDate: true,
        date: '2026-12-14',
      }).success,
    ).toBe(true)
  })

  it('validates conditional situationDescription and date via superRefine', () => {
    const result = momentEntryFormSchema.safeParse({
      ...baseValid,
      situationId: OTHER_SITUATION_VALUE,
      situationDescription: '',
      rememberDate: true,
      date: '',
    })

    expect(result.success).toBe(false)
    if (!result.success) {
      const paths = result.error.issues.map((i) => i.path[0])
      expect(paths).toEqual(['situationDescription', 'date'])
    }
  })
})
