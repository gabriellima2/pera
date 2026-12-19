import { useAuth } from '@/contexts/auth-context'
import { ResetPasswordForm } from '@/screens/auth/reset-password/reset-password-form'
import { renderWithProviders } from '@/test-utils/render-with-providers'
import { screen, userEvent, waitFor } from '@testing-library/react-native'
import { useRouter } from 'expo-router'
import { toast } from 'sonner-native'

jest.mock('@/contexts/auth-context', () => ({
  useAuth: jest.fn(),
}))

const mockUseAuth = useAuth as jest.Mock
const mockUseRouter = useRouter as jest.Mock

const PASSWORD = 'secret123'
const MISMATCHED_PASSWORD = 'different123'
const SHORT_PASSWORD = '123'
const COMPLETE_RECOVERY_ERROR_MESSAGE = 'Sem sessão'
const ERROR_MESSAGE = 'Senha fraca'
const PASSWORD_INPUT_TEST_ID = 'password-input'
const CONFIRM_PASSWORD_INPUT_TEST_ID = 'confirm-password-input'

function getPasswordInput() {
  return screen.getByTestId(PASSWORD_INPUT_TEST_ID)
}

function getConfirmPasswordInput() {
  return screen.getByTestId(CONFIRM_PASSWORD_INPUT_TEST_ID)
}

function getSubmitButton() {
  return screen.getByText('Salvar senha')
}

describe('ResetPasswordForm', () => {
  let mockUpdatePassword: jest.Mock
  let mockCompletePasswordRecovery: jest.Mock
  let mockReplace: jest.Mock

  beforeEach(() => {
    mockUpdatePassword = jest.fn()
    mockCompletePasswordRecovery = jest.fn()
    mockReplace = jest.fn()
    mockUseAuth.mockReturnValue({
      updatePassword: mockUpdatePassword,
      completePasswordRecovery: mockCompletePasswordRecovery,
    })
    mockUseRouter.mockReturnValue({
      push: jest.fn(),
      replace: mockReplace,
      back: jest.fn(),
    })
  })

  it('blocks submission when passwords do not match', async () => {
    await renderWithProviders(<ResetPasswordForm />)

    await userEvent.type(getPasswordInput(), PASSWORD)
    await userEvent.type(getConfirmPasswordInput(), MISMATCHED_PASSWORD)
    await userEvent.press(getSubmitButton())

    await waitFor(() => {
      expect(mockUpdatePassword).not.toHaveBeenCalled()
    })
    expect(mockReplace).not.toHaveBeenCalled()
  })

  it('blocks submission when the password is too short', async () => {
    await renderWithProviders(<ResetPasswordForm />)

    await userEvent.type(getPasswordInput(), SHORT_PASSWORD)
    await userEvent.type(getConfirmPasswordInput(), SHORT_PASSWORD)
    await userEvent.press(getSubmitButton())

    await waitFor(() => {
      expect(mockUpdatePassword).not.toHaveBeenCalled()
    })
  })

  it('updates the password, completes recovery, and navigates', async () => {
    mockUpdatePassword.mockResolvedValueOnce(undefined)
    mockCompletePasswordRecovery.mockResolvedValueOnce(undefined)

    await renderWithProviders(<ResetPasswordForm />)

    await userEvent.type(getPasswordInput(), PASSWORD)
    await userEvent.type(getConfirmPasswordInput(), PASSWORD)
    await userEvent.press(getSubmitButton())

    await waitFor(() => {
      expect(mockUpdatePassword).toHaveBeenCalledWith(
        PASSWORD,
        expect.any(Object),
      )
    })

    expect(mockCompletePasswordRecovery).toHaveBeenCalled()
    expect(toast.success).toHaveBeenCalled()
    expect(mockReplace).toHaveBeenCalled()
  })

  it('still navigates when completing recovery fails', async () => {
    mockUpdatePassword.mockResolvedValueOnce(undefined)
    mockCompletePasswordRecovery.mockRejectedValueOnce(
      new Error(COMPLETE_RECOVERY_ERROR_MESSAGE),
    )

    await renderWithProviders(<ResetPasswordForm />)

    await userEvent.type(getPasswordInput(), PASSWORD)
    await userEvent.type(getConfirmPasswordInput(), PASSWORD)
    await userEvent.press(getSubmitButton())

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalled()
    })
  })

  it('shows an error toast when updating the password fails', async () => {
    mockUpdatePassword.mockRejectedValueOnce(new Error(ERROR_MESSAGE))

    await renderWithProviders(<ResetPasswordForm />)

    await userEvent.type(getPasswordInput(), PASSWORD)
    await userEvent.type(getConfirmPasswordInput(), PASSWORD)
    await userEvent.press(getSubmitButton())

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(ERROR_MESSAGE)
    })
    expect(mockCompletePasswordRecovery).not.toHaveBeenCalled()
    expect(mockReplace).not.toHaveBeenCalled()
  })
})
