import { OTHER_SITUATION_VALUE } from '@/constants/other-situation'
import { getMomentEntrySituationFormDefaults } from '@/screens/moment-entries/edit-moment-entry/utils'

describe('getMomentEntrySituationFormDefaults', () => {
  it('returns the linked situation id and clears situationDescription when situations is present', () => {
    expect(
      getMomentEntrySituationFormDefaults({
        situations: { id: 'sit-123' },
        situation_description: 'legacy description',
      }),
    ).toEqual({
      situationId: 'sit-123',
      situationDescription: '',
    })
  })

  it('returns OTHER_SITUATION_VALUE and situation_description when situations is null', () => {
    expect(
      getMomentEntrySituationFormDefaults({
        situations: null,
        situation_description: 'Conflito no trabalho',
      }),
    ).toEqual({
      situationId: OTHER_SITUATION_VALUE,
      situationDescription: 'Conflito no trabalho',
    })
  })

  it('falls back to empty string when both situations and situation_description are null', () => {
    expect(
      getMomentEntrySituationFormDefaults({
        situations: null,
        situation_description: null,
      }),
    ).toEqual({
      situationId: OTHER_SITUATION_VALUE,
      situationDescription: '',
    })
  })
})
