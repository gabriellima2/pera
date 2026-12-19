import { EMOTION_LABELS, EMOTION_TYPE_ENUM } from '@/constants/emotions'
import { fetchTodayDailyEntry } from '@/lib/supabase/data/daily-entries'
import { TodayDailyEntry } from '@/screens/daily-entries/daily-entries-preview/today-daily-entry'
import { renderWithProviders } from '@/test-utils/render-with-providers'
import { screen, userEvent, waitFor } from '@testing-library/react-native'
import { useRouter } from 'expo-router'

jest.mock('@/lib/supabase/data/daily-entries', () => ({
  fetchTodayDailyEntry: jest.fn(),
}))

const mockFetchTodayDailyEntry = fetchTodayDailyEntry as jest.Mock
const mockUseRouter = useRouter as jest.Mock

describe('TodayDailyEntry', () => {
  let mockPush: jest.Mock

  beforeEach(() => {
    mockPush = jest.fn()
    mockUseRouter.mockReturnValue({
      push: mockPush,
      replace: jest.fn(),
      back: jest.fn(),
      canGoBack: jest.fn(() => true),
    })
  })

  it('shows the entry emotion when today already has a record', async () => {
    mockFetchTodayDailyEntry.mockResolvedValueOnce({
      id: 'entry-1',
      emotion: EMOTION_TYPE_ENUM.HAPPY,
    })

    await renderWithProviders(<TodayDailyEntry />)

    expect(await screen.findByText('Seu registro de hoje foi:')).toBeTruthy()
    expect(
      screen.getByText(EMOTION_LABELS[EMOTION_TYPE_ENUM.HAPPY]),
    ).toBeTruthy()
  })

  it('shows the emotion picker and navigates when there is no record', async () => {
    mockFetchTodayDailyEntry.mockResolvedValueOnce(null)

    await renderWithProviders(<TodayDailyEntry />)

    expect(await screen.findByText('Como foi o seu dia?')).toBeTruthy()

    await userEvent.press(
      screen.getByText(EMOTION_LABELS[EMOTION_TYPE_ENUM.HAPPY]),
    )

    expect(mockPush).toHaveBeenCalled()
  })

  it('shows an error message when fetching today entry fails', async () => {
    mockFetchTodayDailyEntry.mockRejectedValueOnce(new Error('Falha'))

    await renderWithProviders(<TodayDailyEntry />)

    await waitFor(() => {
      expect(screen.getByText('Erro ao buscar registro de hoje.')).toBeTruthy()
    })
  })
})
