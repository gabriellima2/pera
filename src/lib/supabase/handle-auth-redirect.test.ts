import { supabaseClient } from '@/lib/supabase/client'
import {
  handleSupabaseAuthRedirect,
  urlHasSupabaseAuthRedirectTokens,
} from '@/lib/supabase/handle-auth-redirect'

jest.mock('@/lib/supabase/client', () => ({
  supabaseClient: {
    auth: {
      setSession: jest.fn(),
    },
  },
}))

const mockSetSession = supabaseClient.auth.setSession as jest.Mock

describe('handle-auth-redirect', () => {
  describe('urlHasSupabaseAuthRedirectTokens', () => {
    it('returns true when both access_token and refresh_token are in the URL hash', () => {
      expect(
        urlHasSupabaseAuthRedirectTokens(
          'pera://auth#access_token=abc&refresh_token=def',
        ),
      ).toBe(true)
    })

    it('returns false when either token is missing or tokens are only in query', () => {
      expect(
        urlHasSupabaseAuthRedirectTokens('pera://auth#access_token=abc'),
      ).toBe(false)
      expect(
        urlHasSupabaseAuthRedirectTokens(
          'pera://auth?access_token=abc&refresh_token=def',
        ),
      ).toBe(false)
      expect(urlHasSupabaseAuthRedirectTokens('pera://auth')).toBe(false)
    })
  })

  describe('handleSupabaseAuthRedirect', () => {
    it('returns kind "none" when URL has no errors or tokens', async () => {
      await expect(handleSupabaseAuthRedirect('pera://auth')).resolves.toEqual({
        kind: 'none',
      })
      expect(mockSetSession).not.toHaveBeenCalled()
    })

    it('returns an error result for otp_expired or access_denied in hash or query', async () => {
      const hashResult = await handleSupabaseAuthRedirect(
        'pera://auth#error_code=otp_expired',
      )
      expect(hashResult).toEqual({
        kind: 'error',
        message: expect.any(String),
      })
      if (hashResult.kind === 'error') {
        expect(hashResult.message.trim().length).toBeGreaterThan(0)
      }

      const queryResult = await handleSupabaseAuthRedirect(
        'pera://auth?error=access_denied',
      )
      expect(queryResult).toEqual({
        kind: 'error',
        message: expect.any(String),
      })
      if (queryResult.kind === 'error') {
        expect(queryResult.message.trim().length).toBeGreaterThan(0)
      }
    })

    it('returns an error result for other error params', async () => {
      const result = await handleSupabaseAuthRedirect(
        'pera://auth#error=server_error',
      )
      expect(result).toEqual({
        kind: 'error',
        message: expect.any(String),
      })
      if (result.kind === 'error') {
        expect(result.message.trim().length).toBeGreaterThan(0)
      }
    })

    it('handles session redirect, invokes onBeforeSetSession before setSession, and returns "session"', async () => {
      const callOrder: string[] = []
      mockSetSession.mockImplementation(async () => {
        callOrder.push('setSession')
        return { error: null }
      })

      const result = await handleSupabaseAuthRedirect(
        'pera://auth#access_token=at1&refresh_token=rt1',
        {
          onBeforeSetSession: (pending) => {
            callOrder.push(`before:${pending.kind}`)
          },
        },
      )

      expect(result).toEqual({ kind: 'session' })
      expect(callOrder).toEqual(['before:session', 'setSession'])
      expect(mockSetSession).toHaveBeenCalledWith({
        access_token: 'at1',
        refresh_token: 'rt1',
      })
    })

    it('detects type=recovery and returns "recovery"', async () => {
      mockSetSession.mockResolvedValue({ error: null })
      const onBeforeSetSession = jest.fn()

      const result = await handleSupabaseAuthRedirect(
        'pera://reset-password#access_token=at1&refresh_token=rt1&type=recovery',
        { onBeforeSetSession },
      )

      expect(onBeforeSetSession).toHaveBeenCalledWith({ kind: 'recovery' })
      expect(result).toEqual({ kind: 'recovery' })
    })

    it('returns an error result when setSession fails', async () => {
      mockSetSession.mockResolvedValue({ error: new Error('Invalid token') })

      const result = await handleSupabaseAuthRedirect(
        'pera://auth#access_token=at1&refresh_token=rt1',
      )

      expect(result).toEqual({
        kind: 'error',
        message: expect.any(String),
      })
      if (result.kind === 'error') {
        expect(result.message.trim().length).toBeGreaterThan(0)
      }
    })
  })
})
