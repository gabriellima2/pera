import { DeleteMomentEntryBottomSheet } from '@/components/entries/moment-entries/delete-moment-entry-bottom-sheet'
import { momentEntriesQueryKeys } from '@/lib/react-query/data/moment-entries'
import { deleteMomentEntry } from '@/lib/supabase/data/moment-entries'
import {
  createTestQueryClient,
  renderWithProviders,
} from '@/test-utils/render-with-providers'
import { screen, userEvent, waitFor } from '@testing-library/react-native'
import { toast } from 'sonner-native'

jest.mock('@/lib/supabase/data/moment-entries', () => ({
  deleteMomentEntry: jest.fn(),
}))

const mockDeleteMomentEntry = deleteMomentEntry as jest.Mock

const ENTRY_ID = 'moment-1'
const SHEET_TITLE = 'Deletar registro'
const ERROR_MESSAGE = 'Falha ao deletar'

function getConfirmButton() {
  return screen.getByText('Confirmar')
}

describe('DeleteMomentEntryBottomSheet', () => {
  let mockOnClose: jest.Mock

  beforeEach(() => {
    mockOnClose = jest.fn()
  })

  it('deletes the entry, invalidates queries, shows toast, and closes', async () => {
    mockDeleteMomentEntry.mockResolvedValueOnce(undefined)
    const queryClient = createTestQueryClient()
    const invalidateSpy = jest.spyOn(queryClient, 'invalidateQueries')

    await renderWithProviders(
      <DeleteMomentEntryBottomSheet
        isVisible
        momentEntryId={ENTRY_ID}
        onClose={mockOnClose}
      />,
      { queryClient },
    )

    expect(screen.getByText(SHEET_TITLE)).toBeTruthy()
    await userEvent.press(getConfirmButton())

    await waitFor(() => {
      expect(mockDeleteMomentEntry).toHaveBeenCalledWith(
        ENTRY_ID,
        expect.any(Object),
      )
    })

    expect(invalidateSpy).toHaveBeenCalledTimes(2)
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: momentEntriesQueryKeys.ALL,
    })
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: momentEntriesQueryKeys.GET_TO_EDIT(ENTRY_ID),
      exact: true,
    })
    expect(toast.success).toHaveBeenCalled()
    expect(mockOnClose).toHaveBeenCalled()
  })

  it('shows an error toast and keeps the sheet open when deleting fails', async () => {
    mockDeleteMomentEntry.mockRejectedValueOnce(new Error(ERROR_MESSAGE))

    await renderWithProviders(
      <DeleteMomentEntryBottomSheet
        isVisible
        momentEntryId={ENTRY_ID}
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
      <DeleteMomentEntryBottomSheet
        isVisible
        momentEntryId={ENTRY_ID}
        onClose={mockOnClose}
      />,
    )

    expect(screen.getByText(SHEET_TITLE)).toBeTruthy()
    await userEvent.press(screen.getByText('Cancelar'))

    expect(mockOnClose).toHaveBeenCalled()
    expect(mockDeleteMomentEntry).not.toHaveBeenCalled()
  })
})
