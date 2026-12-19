import { fetchDailyEntryToEdit } from '@/lib/supabase/data/daily-entries'
import { EditDailyEntry } from '@/screens/daily-entries/edit-daily-entry/index'
import { renderWithProviders } from '@/test-utils/render-with-providers'
import { screen, waitFor } from '@testing-library/react-native'
import { useLocalSearchParams, useRouter } from 'expo-router'

jest.mock('@/lib/supabase/data/daily-entries', () => ({
  fetchDailyEntryToEdit: jest.fn(),
  updateDailyEntry: jest.fn(),
}))

const mockFetchDailyEntryToEdit = fetchDailyEntryToEdit as jest.Mock
const mockUseLocalSearchParams = useLocalSearchParams as jest.Mock
const mockUseRouter = useRouter as jest.Mock

const ENTRY_ID = 'entry-1'
const NOTES = 'Notas originais'

const DAILY_ENTRY = {
  id: ENTRY_ID,
  emotion: 'happy',
  notes: NOTES,
}

describe('EditDailyEntry', () => {
  beforeEach(() => {
    mockUseLocalSearchParams.mockReturnValue({ id: ENTRY_ID })
    mockUseRouter.mockReturnValue({
      push: jest.fn(),
      replace: jest.fn(),
      back: jest.fn(),
      canGoBack: jest.fn(() => true),
    })
  })

  it('fetches the entry by id and renders the form', async () => {
    mockFetchDailyEntryToEdit.mockResolvedValueOnce(DAILY_ENTRY)

    await renderWithProviders(<EditDailyEntry />)

    expect(
      await screen.findByPlaceholderText('Digite suas anotações'),
    ).toBeTruthy()
    expect(screen.getByDisplayValue(NOTES)).toBeTruthy()
    expect(mockFetchDailyEntryToEdit).toHaveBeenCalledWith(ENTRY_ID)
  })

  it('shows an error state when fetching the entry fails', async () => {
    mockFetchDailyEntryToEdit.mockRejectedValueOnce(new Error('Falha'))

    await renderWithProviders(<EditDailyEntry />)

    await waitFor(() => {
      expect(screen.getByText('Erro ao buscar registro.')).toBeTruthy()
    })
  })
})
