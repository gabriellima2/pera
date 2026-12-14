import { createDailyEntrySchema } from '@/screens/daily-entries/create-daily-entry/schemas'

describe('createDailyEntrySchema', () => {
  it('passes with non-empty emotion and trims notes', () => {
    const result = createDailyEntrySchema.safeParse({
      emotion: ' happy ',
      notes: '  Dia tranquilo  ',
    })
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data).toEqual({
        emotion: 'happy',
        notes: 'Dia tranquilo',
      })
    }
  })

  it('fails when emotion is empty or whitespace', () => {
    expect(
      createDailyEntrySchema.safeParse({ emotion: '   ', notes: '' }).success,
    ).toBe(false)
  })
})
