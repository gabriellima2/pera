import { DeleteDailyEntryBottomSheet } from '@/components/entries/daily-entries/delete-daily-entry-bottom-sheet'
import { dailyEntriesQueryKeys } from '@/lib/react-query/data/daily-entries'
import { deleteDailyEntry } from '@/lib/supabase/data/daily-entries'
import {
  createTestQueryClient,
  renderWithProviders,
} from '@/test-utils/render-with-providers'
import { screen, userEvent, waitFor } from '@testing-library/react-native'
import { toast } from 'sonner-native'

jest.mock('@/lib/supabase/data/daily-entries', () => ({
  deleteDailyEntry: jest.fn(),
}))

const mockDeleteDailyEntry = deleteDailyEntry as jest.Mock

const ENTRY_ID = 'entry-1'
const SHEET_TITLE = 'Deletar registro'
const ERROR_MESSAGE = 'Falha ao deletar'

function getConfirmButton() {
  return screen.getByText('Confirmar')
}

describe('DeleteDailyEntryBottomSheet', () => {
  let mockOnClose: jest.Mock

  beforeEach(() => {
    mockOnClose = jest.fn()
  })

  it('deletes the entry, invalidates queries, shows toast, and closes', async () => {
    mockDeleteDailyEntry.mockResolvedValueOnce(undefined)
    const queryClient = createTestQueryClient()
    const invalidateSpy = jest.spyOn(queryClient, 'invalidateQueries')

    await renderWithProviders(
      <DeleteDailyEntryBottomSheet
        isVisible
        dailyEntryId={ENTRY_ID}
        onClose={mockOnClose}
      />,
      { queryClient },
    )

    expect(screen.getByText(SHEET_TITLE)).toBeTruthy()
    await userEvent.press(getConfirmButton())

    await waitFor(() => {
      expect(mockDeleteDailyEntry).toHaveBeenCalledWith(
        ENTRY_ID,
        expect.any(Object),
      )
    })

    expect(invalidateSpy).toHaveBeenCalledTimes(5)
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
      queryKey: dailyEntriesQueryKeys.GET_TO_EDIT(ENTRY_ID),
      exact: true,
    })
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: dailyEntriesQueryKeys.HAS_TODAY,
    })
    expect(toast.success).toHaveBeenCalled()
    expect(mockOnClose).toHaveBeenCalled()
  })

  it('shows an error toast and keeps the sheet open when deleting fails', async () => {
    mockDeleteDailyEntry.mockRejectedValueOnce(new Error(ERROR_MESSAGE))

    await renderWithProviders(
      <DeleteDailyEntryBottomSheet
        isVisible
        dailyEntryId={ENTRY_ID}
        onClose={mockOnClose}
      />,
    )

    expect(screen.getByText(SHEET_TITLE)).toBeTruthy()
    await userEvent.press(getConfirmButton())

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(ERROR_MESSAGE)
    })
    expect(mockOnClose).not.toHaveBeenCalled()
  })

  it('closes without deleting when cancelled', async () => {
    await renderWithProviders(
      <DeleteDailyEntryBottomSheet
        isVisible
        dailyEntryId={ENTRY_ID}
        onClose={mockOnClose}
      />,
    )

    expect(screen.getByText(SHEET_TITLE)).toBeTruthy()
    await userEvent.press(screen.getByText('Cancelar'))

    expect(mockOnClose).toHaveBeenCalled()
    expect(mockDeleteDailyEntry).not.toHaveBeenCalled()
  })
})
