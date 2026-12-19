import { throwAuthError } from '@/lib/supabase/auth-errors'
import type { AuthError } from '@supabase/supabase-js'

/**
 * Builds the private AuthError instance thrown by `throwAuthError`, required by
 * `isReauthenticationNeeded` (which checks `instanceof AuthError`).
 */
export function createAuthError(code: string, message = 'Auth error') {
  const supabaseError = {
    name: 'AuthApiError',
    message,
    status: 400,
    code,
    __isAuthError: true,
  } as unknown as AuthError

  try {
    throwAuthError(supabaseError)
  } catch (error) {
    return error as Error
  }

  throw new Error('unreachable')
}

export function createReauthenticationNeededError() {
  return createAuthError('reauthentication_needed')
}
