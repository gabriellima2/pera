import { useAuth } from '@/contexts/auth-context'
import { VerifyEmailScreen } from '@/screens/auth/verify-email/index'
import { renderWithProviders } from '@/test-utils/render-with-providers'
import type { Session } from '@supabase/supabase-js'
import { act, screen, userEvent, waitFor } from '@testing-library/react-native'
import { AppState } from 'react-native'

jest.mock('@/contexts/auth-context', () => ({
  useAuth: jest.fn(),
}))

const mockUseAuth = useAuth as jest.Mock

const USER_EMAIL = 'user@example.com'

function buildSession(email: string): Session {
  return { user: { email } } as unknown as Session
}

describe('VerifyEmailScreen', () => {
  let mockRefreshSession: jest.Mock
  let mockSignOut: jest.Mock
  let mockResendSignupConfirmation: jest.Mock
  let appStateListener: ((state: string) => void) | null
  let mockRemove: jest.Mock
  let addEventListenerSpy: jest.SpyInstance

  beforeEach(() => {
    mockRefreshSession = jest.fn().mockResolvedValue({ verified: true })
    mockSignOut = jest.fn().mockResolvedValue(undefined)
    mockResendSignupConfirmation = jest.fn().mockResolvedValue(undefined)
    appStateListener = null
    mockRemove = jest.fn()

    addEventListenerSpy = jest
      .spyOn(AppState, 'addEventListener')
      .mockImplementation((_type, listener) => {
        appStateListener = listener as (state: string) => void
        return { remove: mockRemove } as never
      })

    mockUseAuth.mockReturnValue({
      session: buildSession(USER_EMAIL),
      refreshSession: mockRefreshSession,
      signOut: mockSignOut,
      resendSignupConfirmation: mockResendSignupConfirmation,
    })
  })

  afterEach(() => {
    addEventListenerSpy.mockRestore()
  })

  it('renders the session email in the description', async () => {
    await renderWithProviders(<VerifyEmailScreen />)

    expect(screen.getByText(USER_EMAIL, { exact: false })).toBeTruthy()
  })

  it('falls back to a generic destination when there is no session email', async () => {
    mockUseAuth.mockReturnValue({
      session: null,
      refreshSession: mockRefreshSession,
      signOut: mockSignOut,
      resendSignupConfirmation: mockResendSignupConfirmation,
    })

    await renderWithProviders(<VerifyEmailScreen />)

    expect(screen.getByText(/para o seu e-mail/)).toBeTruthy()
  })

  it('refreshes the session when the app becomes active', async () => {
    await renderWithProviders(<VerifyEmailScreen />)

    await act(async () => {
      appStateListener?.('active')
    })

    await waitFor(() => {
      expect(mockRefreshSession).toHaveBeenCalled()
    })
  })

  it('unsubscribes from AppState on unmount', async () => {
    const { unmount } = await renderWithProviders(<VerifyEmailScreen />)

    await unmount()

    expect(mockRemove).toHaveBeenCalled()
  })

  it('signs out when the sign out button is pressed', async () => {
    await renderWithProviders(<VerifyEmailScreen />)

    await userEvent.press(screen.getByText('Sair da conta'))

    await waitFor(() => {
      expect(mockSignOut).toHaveBeenCalled()
    })
  })
})
