import { useAuth } from '@/contexts/auth-context'
import { CancelResetPasswordButton } from '@/screens/auth/reset-password/cancel-reset-password-button'
import { renderWithProviders } from '@/test-utils/render-with-providers'
import { screen, userEvent, waitFor } from '@testing-library/react-native'
import { useRouter } from 'expo-router'
import { toast } from 'sonner-native'

jest.mock('@/contexts/auth-context', () => ({
  useAuth: jest.fn(),
}))

const mockUseAuth = useAuth as jest.Mock
const mockUseRouter = useRouter as jest.Mock

const ERROR_MESSAGE = 'Falha'

function getCancelButton() {
  return screen.getByText('Cancelar')
}

describe('CancelResetPasswordButton', () => {
  let mockCancelPasswordRecovery: jest.Mock
  let mockReplace: jest.Mock

  beforeEach(() => {
    mockCancelPasswordRecovery = jest.fn()
    mockReplace = jest.fn()
    mockUseAuth.mockReturnValue({
      cancelPasswordRecovery: mockCancelPasswordRecovery,
    })
    mockUseRouter.mockReturnValue({
      push: jest.fn(),
      replace: mockReplace,
      back: jest.fn(),
    })
  })

  it('cancels the recovery and navigates', async () => {
    mockCancelPasswordRecovery.mockResolvedValueOnce(undefined)

    await renderWithProviders(<CancelResetPasswordButton />)

    await userEvent.press(getCancelButton())

    await waitFor(() => {
      expect(mockCancelPasswordRecovery).toHaveBeenCalled()
    })
    expect(mockReplace).toHaveBeenCalled()
  })

  it('shows an error toast and does not navigate when cancelling fails', async () => {
    mockCancelPasswordRecovery.mockRejectedValueOnce(new Error(ERROR_MESSAGE))

    await renderWithProviders(<CancelResetPasswordButton />)

    await userEvent.press(getCancelButton())

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(ERROR_MESSAGE)
    })
    expect(mockReplace).not.toHaveBeenCalled()
  })
})
