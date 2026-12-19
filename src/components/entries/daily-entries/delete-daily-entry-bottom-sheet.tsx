import { DeleteEntryConfirmBottomSheet } from '@/components/entries/delete-entry-confirm-bottom-sheet'
import {
  deleteDailyEntryMutationOptions,
  invalidateDailyEntriesAfterDelete,
} from '@/lib/react-query/data/daily-entries'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner-native'

type DeleteDailyEntryBottomSheetProps = {
  isVisible: boolean
  dailyEntryId: string
  onClose: () => void
}

export function DeleteDailyEntryBottomSheet({
  isVisible,
  dailyEntryId,
  onClose,
}: DeleteDailyEntryBottomSheetProps) {
  const queryClient = useQueryClient()

  const { mutateAsync: deleteDailyEntry, isPending: isDeletingDailyEntry } =
    useMutation({
      ...deleteDailyEntryMutationOptions(),
      onSuccess: () => {
        invalidateDailyEntriesAfterDelete(queryClient, dailyEntryId)
        toast.success('Registro deletado com sucesso')
        onClose()
      },
      onError: (error) => {
        toast.error(error.message)
      },
    })

  return (
    <DeleteEntryConfirmBottomSheet
      isVisible={isVisible}
      onClose={onClose}
      loading={isDeletingDailyEntry}
      onConfirm={() => void deleteDailyEntry(dailyEntryId).catch(() => {})}
    />
  )
}
