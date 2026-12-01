import { Box, type BoxProps } from '@/components/ui/box'
import { Text, type TextProps } from '@/components/ui/text'

export function Screen({ children, ...props }: BoxProps) {
  return (
    <Box flex={1} px="md" justifyContent="center" gap="lg" {...props}>
      {children}
    </Box>
  )
}

export function ScreenHeader({ children, ...props }: BoxProps) {
  return (
    <Box
      gap="md"
      flexDirection="row"
      alignItems="center"
      alignSelf="stretch"
      minWidth={0}
      {...props}
    >
      {children}
    </Box>
  )
}

export function ScreenHeading({ children, ...props }: BoxProps) {
  return (
    <Box gap="sm" flexShrink={1} minWidth={0} alignSelf="stretch" {...props}>
      {children}
    </Box>
  )
}

export function ScreenTitle({ children, ...props }: TextProps) {
  return (
    <Text variant="title" flexShrink={1} {...props}>
      {children}
    </Text>
  )
}

export function ScreenDescription({ children, ...props }: TextProps) {
  return (
    <Text color="foregroundSecondary" flexShrink={1} {...props}>
      {children}
    </Text>
  )
}

export function ScreenBody({ children, ...props }: BoxProps) {
  return (
    <Box flex={1} gap="md" {...props}>
      {children}
    </Box>
  )
}

export function ScreenSupplement({ children, ...props }: BoxProps) {
  return (
    <Box
      flexDirection="row"
      flexWrap="wrap"
      justifyContent="center"
      alignSelf="center"
      alignItems="center"
      {...props}
    >
      {children}
    </Box>
  )
}
