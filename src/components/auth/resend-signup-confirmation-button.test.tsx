import { ResendSignupConfirmationButton } from '@/components/auth/resend-signup-confirmation-button'
import { useAuth } from '@/contexts/auth-context'
import { renderWithProviders } from '@/test-utils/render-with-providers'
import { screen, userEvent, waitFor } from '@testing-library/react-native'
import { toast } from 'sonner-native'

jest.mock('@/contexts/auth-context', () => ({
  useAuth: jest.fn(),
}))

const mockUseAuth = useAuth as jest.Mock

const USER_EMAIL = 'user@example.com'
const ERROR_MESSAGE = 'Falha'

function getButton() {
  return screen.getByText('Reenviar e-mail')
}

describe('ResendSignupConfirmationButton', () => {
  let mockResendSignupConfirmation: jest.Mock

  beforeEach(() => {
    mockResendSignupConfirmation = jest.fn()
    mockUseAuth.mockReturnValue({
      resendSignupConfirmation: mockResendSignupConfirmation,
    })
  })

  it('resends the confirmation email and shows a success toast', async () => {
    mockResendSignupConfirmation.mockResolvedValueOnce(undefined)

    await renderWithProviders(
      <ResendSignupConfirmationButton email={USER_EMAIL} />,
    )

    await userEvent.press(getButton())

    await waitFor(() => {
      expect(mockResendSignupConfirmation).toHaveBeenCalledWith(USER_EMAIL)
    })
    expect(toast.success).toHaveBeenCalled()
  })

  it('shows an error toast when resending fails', async () => {
    mockResendSignupConfirmation.mockRejectedValueOnce(new Error(ERROR_MESSAGE))

    await renderWithProviders(
      <ResendSignupConfirmationButton email={USER_EMAIL} />,
    )

    await userEvent.press(getButton())

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(ERROR_MESSAGE)
    })
    expect(toast.success).not.toHaveBeenCalled()
  })
})
