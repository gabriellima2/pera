import {
  formatDate,
  getCurrentDateString,
  getDateString,
  parseDateString,
} from '@/utils/date'

describe('date utils', () => {
  describe('getDateString', () => {
    it('formats a Date as YYYY-MM-DD with zero-padded month and day', () => {
      expect(getDateString(new Date(2026, 0, 5))).toBe('2026-01-05')
      expect(getDateString(new Date(2026, 11, 14))).toBe('2026-12-14')
    })
  })

  describe('parseDateString', () => {
    it('parses a valid YYYY-MM-DD string (with optional whitespace) into a local Date', () => {
      const parsed = parseDateString(' 2026-03-09 ')
      expect(parsed).toBeInstanceOf(Date)
      expect(parsed?.getFullYear()).toBe(2026)
      expect(parsed?.getMonth()).toBe(2)
      expect(parsed?.getDate()).toBe(9)
    })

    it('returns null for invalid date strings', () => {
      expect(parseDateString('')).toBeNull()
      expect(parseDateString('invalid-date')).toBeNull()
      expect(parseDateString('2026-13-40')).toBeNull()
    })
  })

  describe('formatDate', () => {
    it('formats a Date object with the default dd/MM/yyyy format', () => {
      expect(formatDate(new Date(2026, 11, 14))).toBe('14/12/2026')
    })

    it('formats an ISO date string with default and custom pt-BR formats', () => {
      expect(formatDate('2026-01-05')).toBe('05/01/2026')
      expect(formatDate('2026-01-05', 'MMMM')).toBe('janeiro')
    })

    it('returns an empty string for invalid dates', () => {
      expect(formatDate('not-a-date')).toBe('')
      expect(formatDate(new Date('invalid'))).toBe('')
    })
  })

  describe('getCurrentDateString', () => {
    beforeEach(() => {
      jest.useFakeTimers()
    })

    afterEach(() => {
      jest.useRealTimers()
    })

    it('returns the current local date formatted as YYYY-MM-DD', () => {
      jest.setSystemTime(new Date(2026, 4, 7, 15, 30, 0))
      expect(getCurrentDateString()).toBe('2026-05-07')
    })
  })
})
