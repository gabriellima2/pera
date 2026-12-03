import {
  AlertBottomSheet,
  AlertBottomSheetContent,
  AlertBottomSheetDescription,
  AlertBottomSheetFooter,
  AlertBottomSheetFooterAction,
  AlertBottomSheetFooterCancel,
  AlertBottomSheetHeader,
  AlertBottomSheetTitle,
} from '@/components/ui/alert-bottom-sheet'

type DeleteEntryConfirmBottomSheetProps = {
  isVisible: boolean
  onClose: () => void
  onConfirm: () => void
  loading?: boolean
}

export function DeleteEntryConfirmBottomSheet({
  isVisible,
  onClose,
  onConfirm,
  loading = false,
}: DeleteEntryConfirmBottomSheetProps) {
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
            loading={loading}
            onPress={onConfirm}
          />
          <AlertBottomSheetFooterCancel disabled={loading} onPress={onClose} />
        </AlertBottomSheetFooter>
      </AlertBottomSheetContent>
    </AlertBottomSheet>
  )
}
