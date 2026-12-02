import { Box, type BoxProps } from '@/components/ui/box'
import { useMemo, type ReactNode } from 'react'

export type SwipeActionProps = BoxProps & {
  side: 'left' | 'right'
  children: ReactNode
}

export function SwipeAction({
  side,
  children,
  backgroundColor,
  ...props
}: SwipeActionProps) {
  const radiusProps = useMemo(
    () =>
      side === 'left'
        ? {
            borderTopLeftRadius: 'lg' as const,
            borderBottomLeftRadius: 'lg' as const,
          }
        : {
            borderTopRightRadius: 'lg' as const,
            borderBottomRightRadius: 'lg' as const,
          },
    [side],
  )

  return (
    <Box
      width={80}
      alignItems="center"
      justifyContent="center"
      backgroundColor={backgroundColor}
      {...radiusProps}
      {...props}
    >
      {children}
    </Box>
  )
}
