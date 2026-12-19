import { SignOutConfirmationBottomSheet } from '@/components/auth/sign-out-confirmation-bottom-sheet'
import { useAuth } from '@/contexts/auth-context'
import { renderWithProviders } from '@/test-utils/render-with-providers'
import { screen, userEvent, waitFor } from '@testing-library/react-native'
import { toast } from 'sonner-native'

jest.mock('@/contexts/auth-context', () => ({
  useAuth: jest.fn(),
}))

const mockUseAuth = useAuth as jest.Mock

const SHEET_TITLE = 'Sair da conta'
const ERROR_MESSAGE = 'Falha ao sair'

function getConfirmButton() {
  return screen.getByText('Sair')
}

describe('SignOutConfirmationBottomSheet', () => {
  let mockSignOut: jest.Mock
  let mockOnClose: jest.Mock

  beforeEach(() => {
    mockSignOut = jest.fn()
    mockOnClose = jest.fn()
    mockUseAuth.mockReturnValue({ signOut: mockSignOut })
  })

  it('confirms sign out and closes the sheet', async () => {
    mockSignOut.mockResolvedValueOnce(undefined)

    await renderWithProviders(
      <SignOutConfirmationBottomSheet isVisible onClose={mockOnClose} />,
    )

    expect(screen.getByText(SHEET_TITLE)).toBeTruthy()
    await userEvent.press(getConfirmButton())

    await waitFor(() => {
      expect(mockSignOut).toHaveBeenCalled()
    })
    expect(mockOnClose).toHaveBeenCalled()
  })

  it('shows an error toast and keeps the sheet open when sign out fails', async () => {
    mockSignOut.mockRejectedValueOnce(new Error(ERROR_MESSAGE))

    await renderWithProviders(
      <SignOutConfirmationBottomSheet isVisible onClose={mockOnClose} />,
    )

    expect(screen.getByText(SHEET_TITLE)).toBeTruthy()
    await userEvent.press(getConfirmButton())

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(ERROR_MESSAGE)
    })
    expect(mockOnClose).not.toHaveBeenCalled()
  })

  it('closes the sheet without signing out when cancelled', async () => {
    await renderWithProviders(
      <SignOutConfirmationBottomSheet isVisible onClose={mockOnClose} />,
    )

    expect(screen.getByText(SHEET_TITLE)).toBeTruthy()
    await userEvent.press(screen.getByText('Cancelar'))

    expect(mockOnClose).toHaveBeenCalled()
    expect(mockSignOut).not.toHaveBeenCalled()
  })
})
