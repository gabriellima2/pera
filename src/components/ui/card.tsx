import { Box, type BoxProps } from '@/components/ui/box'
import { Text, type TextProps } from './text'

export function Card(props: BoxProps) {
  return (
    <Box
      backgroundColor="surface"
      p="md"
      borderRadius="lg"
      flexDirection="row"
      alignItems="center"
      gap="md"
      {...props}
    />
  )
}

export function CardHeader(props: BoxProps) {
  return <Box flex={1} gap="xs" {...props} />
}

export function CardTitle(props: TextProps) {
  return <Text variant="subtitle" {...props} />
}

export function CardDescription(props: TextProps) {
  return <Text variant="bodyMuted" {...props} />
}
