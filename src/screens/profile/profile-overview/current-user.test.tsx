import { useAuth } from '@/contexts/auth-context'
import { CurrentUser } from '@/screens/profile/profile-overview/current-user'
import { renderWithProviders } from '@/test-utils/render-with-providers'
import type { Session } from '@supabase/supabase-js'
import { screen } from '@testing-library/react-native'

jest.mock('@/contexts/auth-context', () => ({
  useAuth: jest.fn(),
}))

const mockUseAuth = useAuth as jest.Mock

const USER_NAME = 'João'
const USER_EMAIL = 'user@example.com'
const EMPTY_VALUE = '—'

function buildSession(email: string | undefined, name?: string): Session {
  return {
    user: {
      email,
      user_metadata: { name },
    },
  } as unknown as Session
}

describe('CurrentUser', () => {
  it('renders the user name and email from the session', async () => {
    mockUseAuth.mockReturnValue({
      session: buildSession(USER_EMAIL, USER_NAME),
    })

    await renderWithProviders(<CurrentUser />)

    expect(screen.getByText(USER_NAME)).toBeTruthy()
    expect(screen.getByText(USER_EMAIL)).toBeTruthy()
  })

  it('falls back to a dash when the name is missing', async () => {
    mockUseAuth.mockReturnValue({
      session: buildSession(USER_EMAIL),
    })

    await renderWithProviders(<CurrentUser />)

    expect(screen.getByText(EMPTY_VALUE)).toBeTruthy()
  })

  it('does not render the email description when there is no email', async () => {
    mockUseAuth.mockReturnValue({
      session: buildSession(undefined, USER_NAME),
    })

    await renderWithProviders(<CurrentUser />)

    expect(screen.getByText(USER_NAME)).toBeTruthy()
    expect(screen.queryByText(/@/)).toBeNull()
  })

  it('handles a null session', async () => {
    mockUseAuth.mockReturnValue({ session: null })

    await renderWithProviders(<CurrentUser />)

    expect(screen.getByText(EMPTY_VALUE)).toBeTruthy()
  })
})
