import { Box, type BoxProps } from './box'

export function Form(props: BoxProps) {
  return <Box flexGrow={1} justifyContent="space-between" gap="lg" {...props} />
}

export function FormFooter(props: BoxProps) {
  return <Box gap="md" {...props} />
}
