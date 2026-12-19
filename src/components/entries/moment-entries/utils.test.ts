import { getMomentEntrySituationDisplayText } from '@/components/entries/moment-entries/utils'

describe('getMomentEntrySituationDisplayText', () => {
  it('returns the trimmed predefined situation label with priority over the description', () => {
    expect(
      getMomentEntrySituationDisplayText({
        situations: { label: '  Trabalho  ' },
        situation_description: 'Reunião difícil',
      }),
    ).toBe('Trabalho')
  })

  it('falls back to the description when the predefined label is blank', () => {
    expect(
      getMomentEntrySituationDisplayText({
        situations: { label: '   ' },
        situation_description: '  Fila do banco  ',
      }),
    ).toBe('Fila do banco')
  })

  it('returns the trimmed description when there is no predefined situation', () => {
    expect(
      getMomentEntrySituationDisplayText({
        situations: null,
        situation_description: '  Passeio no parque  ',
      }),
    ).toBe('Passeio no parque')
  })

  it('returns null when neither the label nor the description has content', () => {
    expect(
      getMomentEntrySituationDisplayText({
        situations: null,
        situation_description: null,
      }),
    ).toBeNull()

    expect(
      getMomentEntrySituationDisplayText({
        situations: { label: '  ' },
        situation_description: '   ',
      }),
    ).toBeNull()
  })
})
