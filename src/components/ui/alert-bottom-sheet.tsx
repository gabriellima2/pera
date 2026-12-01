import { BottomSheet, type BottomSheetProps } from './bottom-sheet'
import { Box, type BoxProps } from './box'
import { Button, type ButtonProps } from './button'
import { Text, type TextProps } from './text'

export function AlertBottomSheet(props: BottomSheetProps) {
  return <BottomSheet {...props} />
}

export function AlertBottomSheetContent(props: BoxProps) {
  return <Box gap="lg" {...props} />
}

export function AlertBottomSheetHeader(props: BoxProps) {
  return <Box gap="xs" {...props} />
}

export function AlertBottomSheetTitle(props: TextProps) {
  return <Text variant="subtitle" {...props} />
}

export function AlertBottomSheetDescription(props: TextProps) {
  return <Text variant="bodyMuted" {...props} />
}

export function AlertBottomSheetFooter(props: BoxProps) {
  return <Box gap="sm" {...props} />
}

export function AlertBottomSheetFooterAction(props: ButtonProps) {
  return <Button label="Confirmar" {...props} />
}

export function AlertBottomSheetFooterCancel(props: ButtonProps) {
  return <Button variant="secondary" label="Cancelar" {...props} />
}
