import { useAuth } from '@/contexts/auth-context'
import { ForgotPasswordForm } from '@/screens/auth/forgot-password/forgot-password-form'
import { renderWithProviders } from '@/test-utils/render-with-providers'
import { screen, userEvent, waitFor } from '@testing-library/react-native'
import { toast } from 'sonner-native'

jest.mock('@/contexts/auth-context', () => ({
  useAuth: jest.fn(),
}))

const mockUseAuth = useAuth as jest.Mock

const USER_EMAIL = 'user@example.com'
const INVALID_EMAIL = 'invalid-email'
const ERROR_MESSAGE = 'Falha no envio'

function getEmailInput() {
  return screen.getByPlaceholderText('seu@email.com')
}

function getSubmitButton() {
  return screen.getByText('Enviar link')
}

describe('ForgotPasswordForm', () => {
  let mockRequestPasswordReset: jest.Mock

  beforeEach(() => {
    mockRequestPasswordReset = jest.fn()
    mockUseAuth.mockReturnValue({
      requestPasswordReset: mockRequestPasswordReset,
    })
  })

  it('blocks submission when the email is invalid', async () => {
    await renderWithProviders(<ForgotPasswordForm />)

    await userEvent.type(getEmailInput(), INVALID_EMAIL)
    await userEvent.press(getSubmitButton())

    await waitFor(() => {
      expect(mockRequestPasswordReset).not.toHaveBeenCalled()
    })
  })

  it('requests the password reset and shows a success toast', async () => {
    mockRequestPasswordReset.mockResolvedValueOnce(undefined)

    await renderWithProviders(<ForgotPasswordForm />)

    await userEvent.type(getEmailInput(), USER_EMAIL)
    await userEvent.press(getSubmitButton())

    await waitFor(() => {
      expect(mockRequestPasswordReset).toHaveBeenCalledWith(
        USER_EMAIL,
        expect.any(Object),
      )
    })
    expect(toast.success).toHaveBeenCalled()
  })

  it('shows an error toast when the request fails', async () => {
    mockRequestPasswordReset.mockRejectedValueOnce(new Error(ERROR_MESSAGE))

    await renderWithProviders(<ForgotPasswordForm />)

    await userEvent.type(getEmailInput(), USER_EMAIL)
    await userEvent.press(getSubmitButton())

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(ERROR_MESSAGE)
    })
  })
})
