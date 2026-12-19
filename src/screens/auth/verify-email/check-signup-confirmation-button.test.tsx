import { useAuth } from '@/contexts/auth-context'
import { CheckSignupConfirmationButton } from '@/screens/auth/verify-email/check-signup-confirmation-button'
import { renderWithProviders } from '@/test-utils/render-with-providers'
import { screen, userEvent, waitFor } from '@testing-library/react-native'
import { toast } from 'sonner-native'

jest.mock('@/contexts/auth-context', () => ({
  useAuth: jest.fn(),
}))

const mockUseAuth = useAuth as jest.Mock

const ERROR_MESSAGE = 'Sessão expirada'

function getButton() {
  return screen.getByText('Já confirmei')
}

describe('CheckSignupConfirmationButton', () => {
  let mockRefreshSession: jest.Mock

  beforeEach(() => {
    mockRefreshSession = jest.fn()
    mockUseAuth.mockReturnValue({ refreshSession: mockRefreshSession })
  })

  it('does not warn when the email is already confirmed', async () => {
    mockRefreshSession.mockResolvedValueOnce({ verified: true })

    await renderWithProviders(<CheckSignupConfirmationButton />)

    await userEvent.press(getButton())

    await waitFor(() => {
      expect(mockRefreshSession).toHaveBeenCalled()
    })
    expect(toast.info).not.toHaveBeenCalled()
    expect(toast.error).not.toHaveBeenCalled()
  })

  it('shows an info toast when the email is still not confirmed', async () => {
    mockRefreshSession.mockResolvedValueOnce({ verified: false })

    await renderWithProviders(<CheckSignupConfirmationButton />)

    await userEvent.press(getButton())

    await waitFor(() => {
      expect(toast.info).toHaveBeenCalled()
    })
  })

  it('shows an error toast when refreshing the session fails', async () => {
    mockRefreshSession.mockRejectedValueOnce(new Error(ERROR_MESSAGE))

    await renderWithProviders(<CheckSignupConfirmationButton />)

    await userEvent.press(getButton())

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(ERROR_MESSAGE)
    })
  })
})
