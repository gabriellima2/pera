import { Text, type TextProps } from './text'

type TextOrFallbackProps = Omit<TextProps, 'children'> & {
  value: string | null | undefined
  fallback: string
}

export function TextOrFallback({
  value,
  fallback,
  ...props
}: TextOrFallbackProps) {
  if (value) {
    return <Text {...props}>{value}</Text>
  }

  return (
    <Text {...props} fontStyle="italic">
      {fallback}
    </Text>
  )
}
