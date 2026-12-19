import { fetchAllMomentEntries } from '@/lib/supabase/data/moment-entries'
import { MomentEntriesList } from '@/screens/moment-entries/moment-entries-list/index'
import { renderWithProviders } from '@/test-utils/render-with-providers'
import { flushVirtualizedListUpdates } from '@/test-utils/virtualized-list'
import { screen, waitFor } from '@testing-library/react-native'
import { useRouter } from 'expo-router'

jest.mock('@/lib/supabase/data/moment-entries', () => ({
  fetchAllMomentEntries: jest.fn(),
  deleteMomentEntry: jest.fn(),
}))

const mockFetchAllMomentEntries = fetchAllMomentEntries as jest.Mock
const mockUseRouter = useRouter as jest.Mock

const NOTES = 'Passeio no parque'
const SITUATION_LABEL = 'Trabalho'
const FREE_TEXT_SITUATION = 'Fila do banco'

const ENTRIES = [
  {
    id: 'moment-1',
    date: '2026-01-05',
    emotion: 'happy',
    notes: NOTES,
    situation_description: null,
    situations: { id: 'sit-1', label: SITUATION_LABEL, code: 'work' },
  },
  {
    id: 'moment-2',
    date: null,
    emotion: 'anxious',
    notes: null,
    situation_description: FREE_TEXT_SITUATION,
    situations: null,
  },
]

describe('MomentEntriesList', () => {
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

  it('renders the screen title, create button, and fetched entries', async () => {
    mockFetchAllMomentEntries.mockResolvedValueOnce(ENTRIES)

    await renderWithProviders(<MomentEntriesList />)

    expect(await screen.findByText(NOTES)).toBeTruthy()
    await flushVirtualizedListUpdates()
    expect(screen.getByText(SITUATION_LABEL)).toBeTruthy()
    expect(screen.getByText(FREE_TEXT_SITUATION)).toBeTruthy()
    expect(screen.getByText('Momentos')).toBeTruthy()
    expect(screen.getByLabelText('Criar momento')).toBeTruthy()
  })

  it('shows the empty state when there are no entries', async () => {
    mockFetchAllMomentEntries.mockResolvedValueOnce([])

    await renderWithProviders(<MomentEntriesList />)

    expect(await screen.findByText('Nenhum registro encontrado.')).toBeTruthy()
    await flushVirtualizedListUpdates()
  })

  it('shows an error state when fetching fails', async () => {
    mockFetchAllMomentEntries.mockRejectedValueOnce(new Error('Falha'))

    await renderWithProviders(<MomentEntriesList />)

    await waitFor(() => {
      expect(screen.getByText('Erro ao buscar os registros.')).toBeTruthy()
    })
    await flushVirtualizedListUpdates()
  })
})
