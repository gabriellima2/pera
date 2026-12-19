import { useAuth } from '@/contexts/auth-context'
import { ChangePasswordScreen } from '@/screens/profile/change-password/index'
import { createReauthenticationNeededError } from '@/test-utils/auth-errors'
import { renderWithProviders } from '@/test-utils/render-with-providers'
import { screen, userEvent, waitFor } from '@testing-library/react-native'
import { useRouter } from 'expo-router'
import { toast } from 'sonner-native'

jest.mock('@/contexts/auth-context', () => ({
  useAuth: jest.fn(),
}))

const mockUseAuth = useAuth as jest.Mock
const mockUseRouter = useRouter as jest.Mock

const CURRENT_PASSWORD = 'old123'
const NEW_PASSWORD = 'new123'
const DIFFERENT_PASSWORD = 'different123'
const NONCE = '123456'
const SHORT_NONCE = '123'
const OTP_SECTION_TITLE = 'Código de confirmação'
const ERROR_MESSAGE = 'Senha atual incorreta'
const CURRENT_PASSWORD_INPUT_TEST_ID = 'current-password-input'
const NEW_PASSWORD_INPUT_TEST_ID = 'new-password-input'
const CONFIRM_PASSWORD_INPUT_TEST_ID = 'confirm-password-input'
const NONCE_INPUT_TEST_ID = 'nonce-input'

function getCurrentPasswordInput() {
  return screen.getByTestId(CURRENT_PASSWORD_INPUT_TEST_ID)
}

function getNewPasswordInput() {
  return screen.getByTestId(NEW_PASSWORD_INPUT_TEST_ID)
}

function getConfirmPasswordInput() {
  return screen.getByTestId(CONFIRM_PASSWORD_INPUT_TEST_ID)
}

function getNonceInput() {
  return screen.getByTestId(NONCE_INPUT_TEST_ID)
}

function getSubmitButton() {
  return screen.getByText('Salvar senha')
}

describe('ChangePasswordScreen', () => {
  let mockChangePassword: jest.Mock
  let mockRequestReauthentication: jest.Mock
  let mockBack: jest.Mock

  beforeEach(() => {
    mockChangePassword = jest.fn()
    mockRequestReauthentication = jest.fn()
    mockBack = jest.fn()
    mockUseAuth.mockReturnValue({
      changePassword: mockChangePassword,
      requestReauthentication: mockRequestReauthentication,
    })
    mockUseRouter.mockReturnValue({
      push: jest.fn(),
      replace: jest.fn(),
      back: mockBack,
      canGoBack: jest.fn(() => true),
    })
  })

  it('changes the password without a nonce and navigates back', async () => {
    mockChangePassword.mockResolvedValueOnce(undefined)

    await renderWithProviders(<ChangePasswordScreen />)

    await userEvent.type(getCurrentPasswordInput(), CURRENT_PASSWORD)
    await userEvent.type(getNewPasswordInput(), NEW_PASSWORD)
    await userEvent.type(getConfirmPasswordInput(), NEW_PASSWORD)
    await userEvent.press(getSubmitButton())

    await waitFor(() => {
      expect(mockChangePassword).toHaveBeenCalledWith({
        currentPassword: CURRENT_PASSWORD,
        newPassword: NEW_PASSWORD,
      })
    })

    expect(toast.success).toHaveBeenCalled()
    expect(mockBack).toHaveBeenCalled()
    expect(mockRequestReauthentication).not.toHaveBeenCalled()
  })

  it('blocks submission when the passwords do not match', async () => {
    await renderWithProviders(<ChangePasswordScreen />)

    await userEvent.type(getCurrentPasswordInput(), CURRENT_PASSWORD)
    await userEvent.type(getNewPasswordInput(), NEW_PASSWORD)
    await userEvent.type(getConfirmPasswordInput(), DIFFERENT_PASSWORD)
    await userEvent.press(getSubmitButton())

    expect(mockChangePassword).not.toHaveBeenCalled()
  })

  it('requires reauthentication, then submits again with the nonce', async () => {
    mockChangePassword
      .mockRejectedValueOnce(createReauthenticationNeededError())
      .mockResolvedValueOnce(undefined)
    mockRequestReauthentication.mockResolvedValueOnce(undefined)

    await renderWithProviders(<ChangePasswordScreen />)

    await userEvent.type(getCurrentPasswordInput(), CURRENT_PASSWORD)
    await userEvent.type(getNewPasswordInput(), NEW_PASSWORD)
    await userEvent.type(getConfirmPasswordInput(), NEW_PASSWORD)
    await userEvent.press(getSubmitButton())

    await waitFor(() => {
      expect(mockRequestReauthentication).toHaveBeenCalled()
    })

    expect(await screen.findByText(OTP_SECTION_TITLE)).toBeTruthy()
    expect(toast.success).toHaveBeenCalled()
    expect(mockBack).not.toHaveBeenCalled()

    await userEvent.type(getNonceInput(), NONCE)
    await userEvent.press(getSubmitButton())

    await waitFor(() => {
      expect(mockChangePassword).toHaveBeenCalledTimes(2)
    })
    expect(mockChangePassword).toHaveBeenLastCalledWith({
      currentPassword: CURRENT_PASSWORD,
      newPassword: NEW_PASSWORD,
      nonce: NONCE,
    })
    expect(mockBack).toHaveBeenCalled()
  })

  it('forces a valid OTP code after reauthentication is required', async () => {
    mockChangePassword.mockRejectedValueOnce(
      createReauthenticationNeededError(),
    )
    mockRequestReauthentication.mockResolvedValueOnce(undefined)

    await renderWithProviders(<ChangePasswordScreen />)

    await userEvent.type(getCurrentPasswordInput(), CURRENT_PASSWORD)
    await userEvent.type(getNewPasswordInput(), NEW_PASSWORD)
    await userEvent.type(getConfirmPasswordInput(), NEW_PASSWORD)
    await userEvent.press(getSubmitButton())

    await screen.findByText(OTP_SECTION_TITLE)
    await userEvent.type(getNonceInput(), SHORT_NONCE)
    await userEvent.press(getSubmitButton())

    expect(mockChangePassword).toHaveBeenCalledTimes(1)
  })

  it('resends the reauthentication code', async () => {
    mockChangePassword.mockRejectedValueOnce(
      createReauthenticationNeededError(),
    )
    mockRequestReauthentication.mockResolvedValue(undefined)

    await renderWithProviders(<ChangePasswordScreen />)

    await userEvent.type(getCurrentPasswordInput(), CURRENT_PASSWORD)
    await userEvent.type(getNewPasswordInput(), NEW_PASSWORD)
    await userEvent.type(getConfirmPasswordInput(), NEW_PASSWORD)
    await userEvent.press(getSubmitButton())

    await screen.findByText(OTP_SECTION_TITLE)
    await userEvent.press(screen.getByText('Reenviar código de confirmação'))

    await waitFor(() => {
      expect(mockRequestReauthentication).toHaveBeenCalledTimes(2)
    })
    expect(toast.success).toHaveBeenCalledTimes(2)
  })

  it('shows an error toast for other failures and does not navigate', async () => {
    mockChangePassword.mockRejectedValueOnce(new Error(ERROR_MESSAGE))

    await renderWithProviders(<ChangePasswordScreen />)

    await userEvent.type(getCurrentPasswordInput(), CURRENT_PASSWORD)
    await userEvent.type(getNewPasswordInput(), NEW_PASSWORD)
    await userEvent.type(getConfirmPasswordInput(), NEW_PASSWORD)
    await userEvent.press(getSubmitButton())

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(ERROR_MESSAGE)
    })
    expect(mockBack).not.toHaveBeenCalled()
  })
})
