import { Box } from '@/components/ui/box'
import { theme } from '@/theme'
import type { PropsWithChildren } from 'react'

export function BreathingExerciseFooter({ children }: PropsWithChildren) {
  return (
    <Box
      height={FOOTER_HEIGHT}
      justifyContent="flex-end"
      alignItems="center"
      alignSelf="stretch"
      style={{ paddingBottom: theme.spacing.md }}
    >
      {children}
    </Box>
  )
}

const FOOTER_HEIGHT = 72
