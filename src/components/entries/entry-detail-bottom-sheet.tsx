import { BottomSheet } from '@/components/ui/bottom-sheet'
import { Box } from '@/components/ui/box'
import type { PropsWithChildren } from 'react'

type EntryDetailBottomSheetProps = PropsWithChildren<{
  isVisible: boolean
  onClose: () => void
}>

export function EntryDetailBottomSheet({
  isVisible,
  onClose,
  children,
}: EntryDetailBottomSheetProps) {
  return (
    <BottomSheet isVisible={isVisible} onClose={onClose}>
      <Box gap="xl">{children}</Box>
    </BottomSheet>
  )
}
