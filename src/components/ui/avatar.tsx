import { Box, type BoxProps } from '@/components/ui/box'
import { Text, type TextProps } from '@/components/ui/text'

function getInitials(name: string) {
  const trimmed = name.trim()
  if (!trimmed || trimmed === '—') {
    return '?'
  }

  const parts = trimmed.split(/\s+/).filter(Boolean)
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
  }

  return parts[0].slice(0, 2).toUpperCase()
}

export function Avatar(props: BoxProps) {
  return (
    <Box
      width={60}
      height={60}
      borderRadius="full"
      backgroundColor="accentSoft"
      alignItems="center"
      justifyContent="center"
      {...props}
    />
  )
}

export function AvatarInitials({ name }: { name: string } & TextProps) {
  const initials = getInitials(name)

  return (
    <Text variant="subtitle" color="accent">
      {initials}
    </Text>
  )
}
