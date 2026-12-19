import { AvatarInitials } from '@/components/ui/avatar'
import { renderWithProviders } from '@/test-utils/render-with-providers'
import { screen } from '@testing-library/react-native'

describe('AvatarInitials', () => {
  it('uses the first and last initials for a full name', async () => {
    await renderWithProviders(<AvatarInitials name="Ana Maria Silva" />)

    expect(screen.getByText('AS')).toBeTruthy()
  })

  it('uses the first two letters for a single name', async () => {
    await renderWithProviders(<AvatarInitials name="gabriel" />)

    expect(screen.getByText('GA')).toBeTruthy()
  })

  it('ignores extra whitespace around and between names', async () => {
    await renderWithProviders(<AvatarInitials name="  ana   maria  silva  " />)

    expect(screen.getByText('AS')).toBeTruthy()
  })

  it('returns a question mark for blank names and the empty-name dash', async () => {
    await renderWithProviders(<AvatarInitials name="" />)
    expect(screen.getByText('?')).toBeTruthy()

    await renderWithProviders(<AvatarInitials name="   " />)
    expect(screen.getByText('?')).toBeTruthy()

    await renderWithProviders(<AvatarInitials name="—" />)
    expect(screen.getByText('?')).toBeTruthy()
  })
})
