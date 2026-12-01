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

export type InputProps = Omit<
  ComponentProps<typeof BaseTextInput>,
  'aria-labelledby'
> & {
  id?: string
}

export function Input({ id, ...props }: InputProps) {
  return (
    <BaseTextInput
      aria-labelledby={id}
      keyboardAppearance="light"
      placeholderTextColor={theme.colors.foregroundSecondary}
      {...props}
    />
  )
}
