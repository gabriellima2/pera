import { EMOTIONS, isValidEmotion } from '@/constants/emotions'

describe('isValidEmotion', () => {
  it('accepts every known emotion value', () => {
    for (const emotion of EMOTIONS) {
      expect(isValidEmotion(emotion)).toBe(true)
    }
  })

  it('rejects unknown values and non-string inputs', () => {
    expect(isValidEmotion('unknown')).toBe(false)
    expect(isValidEmotion('HAPPY')).toBe(false)
    expect(isValidEmotion('')).toBe(false)
    expect(isValidEmotion(null)).toBe(false)
    expect(isValidEmotion(undefined)).toBe(false)
    expect(isValidEmotion(1)).toBe(false)
    expect(isValidEmotion({})).toBe(false)
  })
})
