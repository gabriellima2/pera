import { fetchAllDailyEntries } from '@/lib/supabase/data/daily-entries'
import { DailyEntriesList } from '@/screens/daily-entries/daily-entries-list/index'
import { renderWithProviders } from '@/test-utils/render-with-providers'
import { flushVirtualizedListUpdates } from '@/test-utils/virtualized-list'
import { screen, waitFor } from '@testing-library/react-native'
import { useRouter } from 'expo-router'

jest.mock('@/lib/supabase/data/daily-entries', () => ({
  fetchAllDailyEntries: jest.fn(),
  deleteDailyEntry: jest.fn(),
}))

const mockFetchAllDailyEntries = fetchAllDailyEntries as jest.Mock
const mockUseRouter = useRouter as jest.Mock

const ENTRIES = [
  {
    id: 'entry-1',
    date: '2026-01-05',
    emotion: 'happy',
    notes: 'Dia produtivo',
  },
  {
    id: 'entry-2',
    date: '2026-01-04',
    emotion: 'calm',
    notes: 'Dia tranquilo',
  },
]

describe('DailyEntriesList', () => {
  beforeEach(() => {
    // VirtualizedList schedules cell updates with timers; fake timers let us
    // flush them inside `act` instead of leaking updates between tests.
    jest.useFakeTimers()
    mockUseRouter.mockReturnValue({
      push: jest.fn(),
      replace: jest.fn(),
      back: jest.fn(),
      canGoBack: jest.fn(() => true),
    })
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it('renders the screen title and the fetched entries', async () => {
    mockFetchAllDailyEntries.mockResolvedValueOnce(ENTRIES)

    await renderWithProviders(<DailyEntriesList />)

    expect(await screen.findByText(ENTRIES[0].notes)).toBeTruthy()
    await flushVirtualizedListUpdates()
    expect(screen.getByText(ENTRIES[1].notes)).toBeTruthy()
    expect(screen.getByText('Registros diários')).toBeTruthy()
  })

  it('shows the empty state when there are no entries', async () => {
    mockFetchAllDailyEntries.mockResolvedValueOnce([])

    await renderWithProviders(<DailyEntriesList />)

    expect(await screen.findByText('Nenhum registro encontrado.')).toBeTruthy()
    await flushVirtualizedListUpdates()
  })

  it('shows an error state when fetching fails', async () => {
    mockFetchAllDailyEntries.mockRejectedValueOnce(new Error('Falha'))

    await renderWithProviders(<DailyEntriesList />)

    await waitFor(() => {
      expect(screen.getByText('Erro ao buscar os registros.')).toBeTruthy()
    })
    await flushVirtualizedListUpdates()
  })
})
