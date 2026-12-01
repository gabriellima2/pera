import { Theme, theme } from '@/theme'
import {
  createRestyleComponent,
  createVariant,
  VariantProps,
} from '@shopify/restyle'
import type { ComponentProps } from 'react'
import { TextInput } from 'react-native'

const inputVariant = createVariant<Theme, 'inputVariants'>({
  themeKey: 'inputVariants',
})

const BaseTextInput = createRestyleComponent<
  VariantProps<Theme, 'inputVariants'> & ComponentProps<typeof TextInput>,
  Theme
>([inputVariant], TextInput)

type TextareaProps = Omit<
  ComponentProps<typeof BaseTextInput>,
  'aria-labelledby'
> & {
  id?: string
}

export function Textarea({
  id,
  style,
  numberOfLines = 4,
  ...props
}: TextareaProps) {
  return (
    <BaseTextInput
      aria-labelledby={id}
      multiline
      numberOfLines={numberOfLines}
      textAlignVertical="top"
      keyboardAppearance="light"
      placeholderTextColor={theme.colors.foregroundSecondary}
      style={[style, { minHeight: 100 }]}
      {...props}
    />
  )
}
