import { useSituationSelectOptions } from '@/hooks/data/situation-select-options'
import { fetchMomentEntryToEdit } from '@/lib/supabase/data/moment-entries'
import { EditMomentEntry } from '@/screens/moment-entries/edit-moment-entry/index'
import { renderWithProviders } from '@/test-utils/render-with-providers'
import { screen, waitFor } from '@testing-library/react-native'
import { useLocalSearchParams, useRouter } from 'expo-router'

jest.mock('@/lib/supabase/data/moment-entries', () => ({
  fetchMomentEntryToEdit: jest.fn(),
  editMomentEntry: jest.fn(),
}))

jest.mock('@/hooks/data/situation-select-options', () => ({
  useSituationSelectOptions: jest.fn(),
}))

const mockFetchMomentEntryToEdit = fetchMomentEntryToEdit as jest.Mock
const mockUseSituationSelectOptions = useSituationSelectOptions as jest.Mock
const mockUseLocalSearchParams = useLocalSearchParams as jest.Mock
const mockUseRouter = useRouter as jest.Mock

const ENTRY_ID = 'moment-1'
const SITUATION_ID = 'sit-1'
const SITUATION_LABEL = 'Trabalho'
const ERROR_STATE = 'Erro ao buscar dados.'

const ORIGINAL_NOTES = 'Notas originais'

const MOMENT_ENTRY = {
  id: ENTRY_ID,
  emotion: 'happy',
  notes: ORIGINAL_NOTES,
  date: null,
  situation_description: null,
  situations: { id: SITUATION_ID, label: SITUATION_LABEL, code: 'work' },
}

const SITUATION_OPTIONS = [
  { value: SITUATION_ID, label: SITUATION_LABEL },
  { value: 'other', label: 'Outro' },
]

describe('EditMomentEntry', () => {
  beforeEach(() => {
    mockUseLocalSearchParams.mockReturnValue({ id: ENTRY_ID })
    mockUseRouter.mockReturnValue({
      push: jest.fn(),
      replace: jest.fn(),
      back: jest.fn(),
      canGoBack: jest.fn(() => true),
    })
    mockUseSituationSelectOptions.mockReturnValue({
      data: SITUATION_OPTIONS,
      isError: false,
      isPending: false,
    })
  })

  it('fetches the entry and situations, then renders the form', async () => {
    mockFetchMomentEntryToEdit.mockResolvedValueOnce(MOMENT_ENTRY)

    await renderWithProviders(<EditMomentEntry />)

    expect(
      await screen.findByPlaceholderText('Digite suas anotações'),
    ).toBeTruthy()
    expect(screen.getByText(SITUATION_LABEL)).toBeTruthy()
    expect(mockFetchMomentEntryToEdit).toHaveBeenCalledWith(ENTRY_ID)
  })

  it('shows an error state when the entry fetch fails', async () => {
    mockFetchMomentEntryToEdit.mockRejectedValueOnce(new Error('Falha'))

    await renderWithProviders(<EditMomentEntry />)

    await waitFor(() => {
      expect(screen.getByText(ERROR_STATE)).toBeTruthy()
    })
  })

  it('shows an error state when the situations fetch fails', async () => {
    mockFetchMomentEntryToEdit.mockResolvedValueOnce(MOMENT_ENTRY)
    mockUseSituationSelectOptions.mockReturnValue({
      data: [],
      isError: true,
      isPending: false,
    })

    await renderWithProviders(<EditMomentEntry />)

    await waitFor(() => {
      expect(screen.getByText(ERROR_STATE)).toBeTruthy()
    })
  })
})
