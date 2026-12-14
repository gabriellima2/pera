import { parseMinutesToMilliseconds } from '@/utils/general'

describe('parseMinutesToMilliseconds', () => {
  it('converts minutes to milliseconds', () => {
    expect(parseMinutesToMilliseconds(0)).toBe(0)
    expect(parseMinutesToMilliseconds(1)).toBe(60_000)
    expect(parseMinutesToMilliseconds(2.5)).toBe(150_000)
  })
})
