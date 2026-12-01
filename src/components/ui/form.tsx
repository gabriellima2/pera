import { Box, type BoxProps } from './box'

export function Form(props: BoxProps) {
  return <Box flex={1} justifyContent="space-between" gap="lg" {...props} />
}
