import { Box, type BoxProps } from '@/components/ui/box'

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

export function CardContent(props: BoxProps) {
  return <Box flex={1} gap="xs" {...props} />
}
