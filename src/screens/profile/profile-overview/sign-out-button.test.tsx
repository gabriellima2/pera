import { useAuth } from '@/contexts/auth-context'
import { SignOutButton } from '@/screens/profile/profile-overview/sign-out-button'
import { renderWithProviders } from '@/test-utils/render-with-providers'
import { screen, userEvent, waitFor } from '@testing-library/react-native'

jest.mock('@/contexts/auth-context', () => ({
  useAuth: jest.fn(),
}))

const mockUseAuth = useAuth as jest.Mock

const CANCEL_LABEL = 'Cancelar'

function getTriggerButton() {
  return screen.getByText('Sair da conta')
}

function getConfirmButton() {
  return screen.getByText('Sair')
}

function queryCancelButton() {
  return screen.queryByText(CANCEL_LABEL)
}

describe('SignOutButton', () => {
  let mockSignOut: jest.Mock

  beforeEach(() => {
    mockSignOut = jest.fn()
    mockUseAuth.mockReturnValue({ signOut: mockSignOut })
  })

  it('opens the confirmation sheet and signs out', async () => {
    mockSignOut.mockResolvedValueOnce(undefined)

    await renderWithProviders(<SignOutButton />)

    await userEvent.press(getTriggerButton())

    expect(getConfirmButton()).toBeTruthy()
    await userEvent.press(getConfirmButton())

    await waitFor(() => {
      expect(mockSignOut).toHaveBeenCalled()
    })
    await waitFor(() => {
      expect(queryCancelButton()).toBeNull()
    })
  })

  it('closes the sheet without signing out when cancelled', async () => {
    await renderWithProviders(<SignOutButton />)

    await userEvent.press(getTriggerButton())
    await userEvent.press(screen.getByText(CANCEL_LABEL))

    await waitFor(() => {
      expect(queryCancelButton()).toBeNull()
    })
    expect(mockSignOut).not.toHaveBeenCalled()
  })
})
