import { isEmailVerified } from '@/lib/supabase/email-verified'
import type { Session } from '@supabase/supabase-js'

describe('isEmailVerified', () => {
  it('returns false when session is null', () => {
    expect(isEmailVerified(null)).toBe(false)
  })

  it('returns false when email_confirmed_at is missing', () => {
    const session = { user: { id: 'u1' } } as unknown as Session
    expect(isEmailVerified(session)).toBe(false)
  })

  it('returns true when email_confirmed_at is present', () => {
    const session = {
      user: { id: 'u1', email_confirmed_at: '2026-12-14T12:00:00Z' },
    } as unknown as Session
    expect(isEmailVerified(session)).toBe(true)
  })
})
