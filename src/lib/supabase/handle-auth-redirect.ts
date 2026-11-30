import { supabaseClient } from '@/lib/supabase/client'

export type AuthRedirectResult =
  | { kind: 'none' }
  | { kind: 'session' }
  | { kind: 'recovery' }
  | { kind: 'error'; message: string }

const EXPIRED_LINK_MESSAGE =
  'O link expirou ou não é mais válido. Solicite um novo.'
const GENERIC_LINK_MESSAGE =
  'Não foi possível validar o link. Solicite um novo.'

function parseParams(url: string) {
  const hashIndex = url.indexOf('#')
  const queryIndex = url.indexOf('?')

  const hash = hashIndex === -1 ? '' : url.slice(hashIndex + 1)
  const queryEnd = hashIndex === -1 ? url.length : hashIndex
  const query =
    queryIndex === -1 || queryIndex > queryEnd
      ? ''
      : url.slice(queryIndex + 1, queryEnd)

  return {
    hash: new URLSearchParams(hash),
    query: new URLSearchParams(query),
  }
}

function getRedirectTokens(
  url: string,
): { accessToken: string; refreshToken: string } | null {
  const { hash } = parseParams(url)

  const accessToken = hash.get('access_token')
  const refreshToken = hash.get('refresh_token')

  if (!accessToken || !refreshToken) {
    return null
  }

  return { accessToken, refreshToken }
}

export function urlHasSupabaseAuthRedirectTokens(url: string): boolean {
  return getRedirectTokens(url) !== null
}

/**
 * Tokens/errors from GoTrue redirects (implicit flow) arrive in the URL fragment.
 * Errors may also arrive in the query string, so both are checked.
 */
export async function handleSupabaseAuthRedirect(
  url: string,
  options?: { onBeforeSetSession?: (result: AuthRedirectResult) => void },
): Promise<AuthRedirectResult> {
  const { hash, query } = parseParams(url)

  const errorCode =
    hash.get('error_code') ?? query.get('error_code') ?? undefined
  const errorParam = hash.get('error') ?? query.get('error')

  if (errorCode || errorParam) {
    return {
      kind: 'error',
      message:
        errorCode === 'otp_expired' || errorParam === 'access_denied'
          ? EXPIRED_LINK_MESSAGE
          : GENERIC_LINK_MESSAGE,
    }
  }

  const redirectTokens = getRedirectTokens(url)

  if (!redirectTokens) {
    return { kind: 'none' }
  }

  const { accessToken, refreshToken } = redirectTokens

  const result: AuthRedirectResult =
    hash.get('type') === 'recovery' ? { kind: 'recovery' } : { kind: 'session' }

  // Lets the caller flag recovery before the session reaches React state.
  options?.onBeforeSetSession?.(result)

  const { error } = await supabaseClient.auth.setSession({
    access_token: accessToken,
    refresh_token: refreshToken,
  })

  if (error) {
    return { kind: 'error', message: GENERIC_LINK_MESSAGE }
  }

  return result
}
