import type { ReactNode } from 'react'
import { Box, type BoxProps } from './box'
import { Text } from './text'

type LabeledValueProps = BoxProps & {
  label: string
  children: ReactNode
}

export function LabeledValue({ label, children, ...props }: LabeledValueProps) {
  return (
    <Box
      backgroundColor="surface"
      py="md"
      pl="md"
      borderRadius="lg"
      gap="sm"
      {...props}
    >
      <Text variant="caption" color="foregroundSecondary">
        {label}
      </Text>
      {children}
    </Box>
  )
}
