import { editDailyEntrySchema } from '@/screens/daily-entries/edit-daily-entry/schemas'

describe('editDailyEntrySchema', () => {
  it('passes with non-empty emotion and trims notes', () => {
    const result = editDailyEntrySchema.safeParse({
      emotion: ' sad ',
      notes: '  Dia difícil  ',
    })
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data).toEqual({
        emotion: 'sad',
        notes: 'Dia difícil',
      })
    }
  })

  it('fails when emotion is empty', () => {
    expect(
      editDailyEntrySchema.safeParse({ emotion: '', notes: '' }).success,
    ).toBe(false)
  })
})
