import { Text, type TextProps } from './text'

export type LabelProps = Omit<TextProps, 'nativeID'> & {
  htmlFor?: string
}

export function Label({ htmlFor, ...props }: LabelProps) {
  return <Text variant="bodyMedium" nativeID={htmlFor} {...props} />
}
