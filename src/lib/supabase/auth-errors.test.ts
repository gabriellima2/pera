import {
  getAuthErrorMessage,
  isPassableAuthError,
  isReauthenticationNeeded,
  throwAuthError,
} from '@/lib/supabase/auth-errors'
import { AuthApiError, AuthError } from '@supabase/supabase-js'

describe('auth-errors', () => {
  describe('isPassableAuthError', () => {
    it('returns true for non-AuthApiError (e.g. network/retryable AuthError)', () => {
      const error = new AuthError('Network failure')
      expect(isPassableAuthError(error)).toBe(true)
    })

    it('returns false for AuthApiError without a code', () => {
      const error = new AuthApiError('Missing code', 400, undefined)
      expect(isPassableAuthError(error)).toBe(false)
    })

    it('returns true for passable AuthApiError codes', () => {
      expect(
        isPassableAuthError(
          new AuthApiError('Timeout', 504, 'request_timeout'),
        ),
      ).toBe(true)
      expect(
        isPassableAuthError(
          new AuthApiError('Rate limit', 429, 'over_request_rate_limit'),
        ),
      ).toBe(true)
      expect(
        isPassableAuthError(new AuthApiError('Conflict', 409, 'conflict')),
      ).toBe(true)
      expect(
        isPassableAuthError(
          new AuthApiError('Unexpected', 500, 'unexpected_failure'),
        ),
      ).toBe(true)
    })

    it('returns false for non-passable AuthApiError codes', () => {
      expect(
        isPassableAuthError(
          new AuthApiError('Invalid session', 401, 'session_expired'),
        ),
      ).toBe(false)
      expect(
        isPassableAuthError(
          new AuthApiError('Invalid creds', 400, 'invalid_credentiajls'),
        ),
      ).toBe(false)
    })
  })

  describe('getAuthErrorMessage', () => {
    it('returns a non-empty message for mapped and unmapped error codes', () => {
      const mapped = new AuthApiError('Bad creds', 400, 'invalid_credentials')
      const unmapped = new AuthApiError('Exists', 400, 'email_exists')
      const noCode = new AuthError('Unknown')

      expect(getAuthErrorMessage(mapped).trim().length).toBeGreaterThan(0)
      expect(getAuthErrorMessage(unmapped).trim().length).toBeGreaterThan(0)
      expect(getAuthErrorMessage(noCode).trim().length).toBeGreaterThan(0)
      expect(getAuthErrorMessage(mapped)).not.toBe(
        getAuthErrorMessage(unmapped),
      )
    })
  })

  describe('throwAuthError & isReauthenticationNeeded', () => {
    it('throws an AuthError with localized message and code', () => {
      const supabaseErr = new AuthApiError(
        'Reauth needed',
        401,
        'reauthentication_needed',
      )

      let caught: unknown
      try {
        throwAuthError(supabaseErr)
      } catch (err) {
        caught = err
      }

      expect(caught).toBeInstanceOf(Error)
      expect((caught as Error).name).toBe('AuthError')
      expect((caught as Error).message.trim().length).toBeGreaterThan(0)
      expect(isReauthenticationNeeded(caught)).toBe(true)
    })

    it('returns false in isReauthenticationNeeded for other errors or values', () => {
      expect(isReauthenticationNeeded(new Error('other'))).toBe(false)
      expect(isReauthenticationNeeded(null)).toBe(false)

      try {
        throwAuthError(new AuthApiError('Invalid', 400, 'invalid_credentials'))
      } catch (err) {
        expect(isReauthenticationNeeded(err)).toBe(false)
      }
    })
  })
})
