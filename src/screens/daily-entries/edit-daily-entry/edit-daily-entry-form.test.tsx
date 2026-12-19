import { EMOTION_LABELS, EMOTION_TYPE_ENUM } from '@/constants/emotions'
import { dailyEntriesQueryKeys } from '@/lib/react-query/data/daily-entries'
import { updateDailyEntry } from '@/lib/supabase/data/daily-entries'
import { EditDailyEntryForm } from '@/screens/daily-entries/edit-daily-entry/edit-daily-entry-form'
import {
  createTestQueryClient,
  renderWithProviders,
} from '@/test-utils/render-with-providers'
import { screen, userEvent, waitFor } from '@testing-library/react-native'
import { useRouter } from 'expo-router'
import { toast } from 'sonner-native'

jest.mock('@/lib/supabase/data/daily-entries', () => ({
  updateDailyEntry: jest.fn(),
}))

const mockUpdateDailyEntry = updateDailyEntry as jest.Mock
const mockUseRouter = useRouter as jest.Mock

const ORIGINAL_NOTES = 'Notas originais'
const UPDATED_NOTES = 'Notas atualizadas'
const ERROR_MESSAGE = 'Falha ao atualizar'

const DAILY_ENTRY = {
  id: 'entry-1',
  emotion: EMOTION_TYPE_ENUM.HAPPY,
  notes: ORIGINAL_NOTES,
}

function getNotesInput() {
  return screen.getByPlaceholderText('Digite suas anotações')
}

function getSubmitButton() {
  return screen.getByText('Salvar')
}

describe('EditDailyEntryForm', () => {
  let mockPush: jest.Mock

  beforeEach(() => {
    mockPush = jest.fn()
    mockUseRouter.mockReturnValue({
      push: mockPush,
      replace: jest.fn(),
      back: jest.fn(),
    })
  })

  it('prefills the current emotion and notes', async () => {
    await renderWithProviders(<EditDailyEntryForm dailyEntry={DAILY_ENTRY} />)

    expect(getNotesInput().props.value).toBe(ORIGINAL_NOTES)
    expect(
      screen.getByRole('button', {
        name: EMOTION_LABELS[EMOTION_TYPE_ENUM.HAPPY],
        selected: true,
      }),
    ).toBeTruthy()
  })

  it('updates the entry, invalidates queries, shows toast, and navigates', async () => {
    mockUpdateDailyEntry.mockResolvedValueOnce(undefined)
    const queryClient = createTestQueryClient()
    const invalidateSpy = jest.spyOn(queryClient, 'invalidateQueries')

    await renderWithProviders(<EditDailyEntryForm dailyEntry={DAILY_ENTRY} />, {
      queryClient,
    })

    await userEvent.press(
      screen.getByText(EMOTION_LABELS[EMOTION_TYPE_ENUM.CALM]),
    )
    await userEvent.clear(getNotesInput())
    await userEvent.type(getNotesInput(), UPDATED_NOTES)
    await userEvent.press(getSubmitButton())

    await waitFor(() => {
      expect(mockUpdateDailyEntry).toHaveBeenCalledWith(
        {
          id: DAILY_ENTRY.id,
          emotion: EMOTION_TYPE_ENUM.CALM,
          notes: UPDATED_NOTES,
        },
        expect.any(Object),
      )
    })

    expect(toast.success).toHaveBeenCalled()
    expect(invalidateSpy).toHaveBeenCalledTimes(4)
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: dailyEntriesQueryKeys.ALL,
    })
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: dailyEntriesQueryKeys.TODAY,
    })
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: dailyEntriesQueryKeys.PREVIEW,
    })
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: dailyEntriesQueryKeys.GET_TO_EDIT(DAILY_ENTRY.id),
      exact: true,
    })
    expect(mockPush).toHaveBeenCalled()
  })

  it('shows an error toast and does not navigate when updating fails', async () => {
    mockUpdateDailyEntry.mockRejectedValueOnce(new Error(ERROR_MESSAGE))

    await renderWithProviders(<EditDailyEntryForm dailyEntry={DAILY_ENTRY} />)

    await userEvent.press(getSubmitButton())

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(ERROR_MESSAGE)
    })
    expect(mockPush).not.toHaveBeenCalled()
  })
})
