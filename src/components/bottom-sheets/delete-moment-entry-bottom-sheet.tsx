import {
  deleteMomentEntryMutationOptions,
  invalidateMomentEntriesAfterDelete,
} from '@/lib/react-query/data/moment-entries'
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
            loading={isDeletingMomentEntry}
            onPress={() => deleteMomentEntry(momentEntryId)}
          />
          <AlertBottomSheetFooterCancel
            disabled={isDeletingMomentEntry}
            onPress={onClose}
          />
        </AlertBottomSheetFooter>
      </AlertBottomSheetContent>
    </AlertBottomSheet>
  )
}
