import { useAuth } from '@/contexts/auth-context'
import { supabaseClient } from '@/lib/supabase/client'
import { SignUpForm } from '@/screens/auth/sign-up/sign-up-form'
import { renderWithProviders } from '@/test-utils/render-with-providers'
import type { Session } from '@supabase/supabase-js'
import { screen, userEvent, waitFor } from '@testing-library/react-native'
import { useRouter } from 'expo-router'
import { toast } from 'sonner-native'

jest.mock('@/contexts/auth-context', () => ({
  useAuth: jest.fn(),
}))

jest.mock('@/lib/supabase/client', () => ({
  supabaseClient: {
    auth: {
      getSession: jest.fn(),
    },
  },
}))

const mockUseAuth = useAuth as jest.Mock
const mockUseRouter = useRouter as jest.Mock
const mockGetSession = supabaseClient.auth.getSession as jest.Mock

const USER_NAME = 'João'
const USER_EMAIL = 'joao@example.com'
const USER_PASSWORD = 'secret123'
const INVALID_EMAIL = 'invalid-email'
const SHORT_PASSWORD = '123'
const ERROR_MESSAGE = 'E-mail já cadastrado'
const PASSWORD_INPUT_TEST_ID = 'password-input'

function buildSession(emailConfirmedAt: string | null): Session {
  return {
    user: { email_confirmed_at: emailConfirmedAt },
  } as unknown as Session
}

function getNameInput() {
  return screen.getByPlaceholderText('Ex.: João')
}

function getEmailInput() {
  return screen.getByPlaceholderText('email@exemplo.com')
}

function getPasswordInput() {
  return screen.getByTestId(PASSWORD_INPUT_TEST_ID)
}

function getSubmitButton() {
  return screen.getByText('Criar conta')
}

describe('SignUpForm', () => {
  let mockSignUp: jest.Mock
  let mockReplace: jest.Mock

  beforeEach(() => {
    mockSignUp = jest.fn()
    mockReplace = jest.fn()
    mockUseAuth.mockReturnValue({ signUp: mockSignUp })
    mockUseRouter.mockReturnValue({
      push: jest.fn(),
      replace: mockReplace,
      back: jest.fn(),
    })
    mockGetSession.mockResolvedValue({ data: { session: null } })
  })

  it('blocks submission when fields are missing or invalid', async () => {
    await renderWithProviders(<SignUpForm />)

    await userEvent.type(getEmailInput(), INVALID_EMAIL)
    await userEvent.type(getPasswordInput(), SHORT_PASSWORD)
    await userEvent.press(getSubmitButton())

    await waitFor(() => {
      expect(mockSignUp).not.toHaveBeenCalled()
    })
    expect(mockGetSession).not.toHaveBeenCalled()
    expect(mockReplace).not.toHaveBeenCalled()
  })

  it('navigates when the new session is verified', async () => {
    mockSignUp.mockResolvedValueOnce(undefined)
    mockGetSession.mockResolvedValueOnce({
      data: { session: buildSession('2026-01-01T00:00:00.000Z') },
    })

    await renderWithProviders(<SignUpForm />)

    await userEvent.type(getNameInput(), USER_NAME)
    await userEvent.type(getEmailInput(), USER_EMAIL)
    await userEvent.type(getPasswordInput(), USER_PASSWORD)
    await userEvent.press(getSubmitButton())

    await waitFor(() => {
      expect(mockSignUp).toHaveBeenCalledWith(
        {
          name: USER_NAME,
          email: USER_EMAIL,
          password: USER_PASSWORD,
        },
        expect.any(Object),
      )
    })

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalled()
    })
  })

  it('navigates when the new session is not verified', async () => {
    mockSignUp.mockResolvedValueOnce(undefined)
    mockGetSession.mockResolvedValueOnce({
      data: { session: buildSession(null) },
    })

    await renderWithProviders(<SignUpForm />)

    await userEvent.type(getNameInput(), USER_NAME)
    await userEvent.type(getEmailInput(), USER_EMAIL)
    await userEvent.type(getPasswordInput(), USER_PASSWORD)
    await userEvent.press(getSubmitButton())

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalled()
    })
  })

  it('navigates when there is no session', async () => {
    mockSignUp.mockResolvedValueOnce(undefined)
    mockGetSession.mockResolvedValueOnce({ data: { session: null } })

    await renderWithProviders(<SignUpForm />)

    await userEvent.type(getNameInput(), USER_NAME)
    await userEvent.type(getEmailInput(), USER_EMAIL)
    await userEvent.type(getPasswordInput(), USER_PASSWORD)
    await userEvent.press(getSubmitButton())

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalled()
    })
  })

  it('shows an error toast and does not navigate when sign-up fails', async () => {
    mockSignUp.mockRejectedValueOnce(new Error(ERROR_MESSAGE))

    await renderWithProviders(<SignUpForm />)

    await userEvent.type(getNameInput(), USER_NAME)
    await userEvent.type(getEmailInput(), USER_EMAIL)
    await userEvent.type(getPasswordInput(), USER_PASSWORD)
    await userEvent.press(getSubmitButton())

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(ERROR_MESSAGE)
    })
    expect(mockReplace).not.toHaveBeenCalled()
  })
})
