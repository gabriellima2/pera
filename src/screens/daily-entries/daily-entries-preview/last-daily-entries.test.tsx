import { DAILY_ENTRIES_PREVIEW_LIMIT } from '@/lib/react-query/data/daily-entries'
import { fetchLastDailyEntriesPreview } from '@/lib/supabase/data/daily-entries'
import { LastDailyEntries } from '@/screens/daily-entries/daily-entries-preview/last-daily-entries'
import { renderWithProviders } from '@/test-utils/render-with-providers'
import { screen, waitFor } from '@testing-library/react-native'

jest.mock('@/lib/supabase/data/daily-entries', () => ({
  DAILY_ENTRIES_PREVIEW_LIMIT: 7,
  fetchLastDailyEntriesPreview: jest.fn(),
  deleteDailyEntry: jest.fn(),
}))

const mockFetchLastDailyEntriesPreview =
  fetchLastDailyEntriesPreview as jest.Mock

const VIEW_ALL_LABEL = 'Ver todos'

function buildEntries(count: number) {
  return Array.from({ length: count }, (_, index) => ({
    id: `entry-${index}`,
    date: `2026-01-${(index + 1).toString().padStart(2, '0')}`,
    emotion: 'happy',
    notes: `Notas ${index}`,
  }))
}

describe('LastDailyEntries', () => {
  it('renders the preview entries without the "Ver todos" link', async () => {
    const entries = buildEntries(3)
    mockFetchLastDailyEntriesPreview.mockResolvedValueOnce(entries)

    await renderWithProviders(<LastDailyEntries />)

    expect(await screen.findByText(entries[0].notes)).toBeTruthy()
    expect(screen.getByText(entries[2].notes)).toBeTruthy()
    expect(
      screen.getByText(`Últimos ${DAILY_ENTRIES_PREVIEW_LIMIT} registros`),
    ).toBeTruthy()
    expect(screen.queryByText(VIEW_ALL_LABEL)).toBeNull()
  })

  it('shows the "Ver todos" link when there are more entries than the preview limit', async () => {
    mockFetchLastDailyEntriesPreview.mockResolvedValueOnce(
      buildEntries(DAILY_ENTRIES_PREVIEW_LIMIT + 1),
    )

    await renderWithProviders(<LastDailyEntries />)

    expect(await screen.findByText(VIEW_ALL_LABEL)).toBeTruthy()
  })

  it('shows the empty state when there are no entries', async () => {
    mockFetchLastDailyEntriesPreview.mockResolvedValueOnce([])

    await renderWithProviders(<LastDailyEntries />)

    expect(await screen.findByText('Nenhum registro encontrado.')).toBeTruthy()
  })

  it('shows an error state when fetching fails', async () => {
    mockFetchLastDailyEntriesPreview.mockRejectedValueOnce(new Error('Falha'))

    await renderWithProviders(<LastDailyEntries />)

    await waitFor(() => {
      expect(
        screen.getByText('Erro ao buscar os últimos registros.'),
      ).toBeTruthy()
    })
  })
})
