import {
  deleteDailyEntryMutationOptions,
  invalidateDailyEntriesAfterDelete,
} from '@/lib/react-query/data/daily-entries'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner-native'
import {
  AlertBottomSheet,
  AlertBottomSheetContent,
  AlertBottomSheetDescription,
  AlertBottomSheetFooter,
  AlertBottomSheetFooterAction,
  AlertBottomSheetFooterCancel,
  AlertBottomSheetHeader,
  AlertBottomSheetTitle,
} from '../ui/alert-bottom-sheet'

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
    <AlertBottomSheet isVisible={isVisible} onClose={onClose}>
      <AlertBottomSheetContent>
        <AlertBottomSheetHeader>
          <AlertBottomSheetTitle>Deletar registro</AlertBottomSheetTitle>
          <AlertBottomSheetDescription>
            Tem certeza que deseja deletar este registro? Esta ação não pode ser
            desfeita.
          </AlertBottomSheetDescription>
        </AlertBottomSheetHeader>

        <AlertBottomSheetFooter>
          <AlertBottomSheetFooterAction
            variant="danger"
            loading={isDeletingDailyEntry}
            onPress={() => deleteDailyEntry(dailyEntryId)}
          />
          <AlertBottomSheetFooterCancel
            disabled={isDeletingDailyEntry}
            onPress={onClose}
          />
        </AlertBottomSheetFooter>
      </AlertBottomSheetContent>
    </AlertBottomSheet>
  )
}
