import { DeleteEntryConfirmBottomSheet } from '@/components/entries/delete-entry-confirm-bottom-sheet'
import {
  deleteMomentEntryMutationOptions,
  invalidateMomentEntriesAfterDelete,
} from '@/lib/react-query/data/moment-entries'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner-native'

type DeleteMomentEntryBottomSheetProps = {
  isVisible: boolean
  momentEntryId: string
  onClose: () => void
}

export function DeleteMomentEntryBottomSheet({
  isVisible,
  momentEntryId,
  onClose,
}: DeleteMomentEntryBottomSheetProps) {
  const queryClient = useQueryClient()

  const { mutateAsync: deleteMomentEntry, isPending: isDeletingMomentEntry } =
    useMutation({
      ...deleteMomentEntryMutationOptions(),
      onSuccess: () => {
        invalidateMomentEntriesAfterDelete(queryClient, momentEntryId)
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
      loading={isDeletingMomentEntry}
      onConfirm={() => void deleteMomentEntry(momentEntryId).catch(() => {})}
    />
  )
}
