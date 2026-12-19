import { useAuth } from '@/contexts/auth-context'
import { SignInForm } from '@/screens/auth/sign-in/sign-in-form'
import { renderWithProviders } from '@/test-utils/render-with-providers'
import { screen, userEvent, waitFor } from '@testing-library/react-native'
import { useRouter } from 'expo-router'
import { toast } from 'sonner-native'

jest.mock('@/contexts/auth-context', () => ({
  useAuth: jest.fn(),
}))

const mockUseAuth = useAuth as jest.Mock
const mockUseRouter = useRouter as jest.Mock

const INVALID_EMAIL = 'invalid-email'
const USER_EMAIL = 'user@example.com'
const EMAIL_WITH_SPACES = '  user@example.com  '
const USER_PASSWORD = 'secret123'
const WRONG_PASSWORD = 'wrong-password'
const ERROR_MESSAGE = 'E-mail ou senha incorretos.'
const PASSWORD_INPUT_TEST_ID = 'password-input'

function getEmailInput() {
  return screen.getByPlaceholderText('email@exemplo.com')
}

function getPasswordInput() {
  return screen.getByTestId(PASSWORD_INPUT_TEST_ID)
}

function getSubmitButton() {
  return screen.getByText('Entrar')
}

describe('SignInForm', () => {
  let mockSignIn: jest.Mock
  let mockReplace: jest.Mock

  beforeEach(() => {
    mockSignIn = jest.fn()
    mockReplace = jest.fn()
    mockUseAuth.mockReturnValue({ signIn: mockSignIn })
    mockUseRouter.mockReturnValue({
      push: jest.fn(),
      replace: mockReplace,
      back: jest.fn(),
    })
  })

  it('blocks submission when email is invalid or password is empty', async () => {
    await renderWithProviders(<SignInForm />)

    await userEvent.type(getEmailInput(), INVALID_EMAIL)
    await userEvent.press(getSubmitButton())

    await waitFor(() => {
      expect(mockSignIn).not.toHaveBeenCalled()
    })
    expect(mockReplace).not.toHaveBeenCalled()
  })

  it('calls signIn and replaces route on valid submission', async () => {
    mockSignIn.mockResolvedValueOnce(undefined)

    await renderWithProviders(<SignInForm />)

    await userEvent.type(getEmailInput(), EMAIL_WITH_SPACES)
    await userEvent.type(getPasswordInput(), USER_PASSWORD)
    await userEvent.press(getSubmitButton())

    await waitFor(() => {
      expect(mockSignIn).toHaveBeenCalledWith(
        {
          email: EMAIL_WITH_SPACES,
          password: USER_PASSWORD,
        },
        expect.any(Object),
      )
    })
    expect(mockReplace).toHaveBeenCalled()
  })

  it('shows an error toast and does not navigate when sign-in fails', async () => {
    mockSignIn.mockRejectedValueOnce(new Error(ERROR_MESSAGE))

    await renderWithProviders(<SignInForm />)

    await userEvent.type(getEmailInput(), USER_EMAIL)
    await userEvent.type(getPasswordInput(), WRONG_PASSWORD)
    await userEvent.press(getSubmitButton())

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(ERROR_MESSAGE)
    })
    expect(mockReplace).not.toHaveBeenCalled()
  })
})
