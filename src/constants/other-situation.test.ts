import {
  OTHER_SITUATION_VALUE,
  isOtherSituationValue,
} from '@/constants/other-situation'

describe('isOtherSituationValue', () => {
  it('returns true for the "other" situation constant', () => {
    expect(isOtherSituationValue(OTHER_SITUATION_VALUE)).toBe(true)
    expect(isOtherSituationValue('other')).toBe(true)
  })

  it('returns false for any other string value', () => {
    expect(isOtherSituationValue('123')).toBe(false)
    expect(isOtherSituationValue('')).toBe(false)
    expect(isOtherSituationValue('OTHER')).toBe(false)
  })
})
