import type { Theme } from '@/theme'
import {
  createRestyleComponent,
  createVariant,
  type VariantProps,
} from '@shopify/restyle'
import { type ComponentProps, type ElementType } from 'react'
import { Pressable } from 'react-native'
import { Box, type BoxProps } from './box'
import { Text } from './text'

export function ChipGroup(props: BoxProps) {
  return <Box flexDirection="row" gap="sm" flexWrap="wrap" {...props} />
}

const chipVariant = createVariant<Theme, 'chipVariants'>({
  themeKey: 'chipVariants',
})

const BaseChip = createRestyleComponent<
  VariantProps<Theme, 'chipVariants'> & BoxProps,
  Theme
>([chipVariant], Box)

type ChipProps = ComponentProps<typeof BaseChip> & {
  label: string
  rightIcon?: ElementType
  leftIcon?: ElementType
  onPress: () => void
}

export function Chip({
  label,
  rightIcon: RightIcon,
  leftIcon: LeftIcon,
  onPress,
  accessibilityState,
  ...props
}: ChipProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={accessibilityState}
      onPress={onPress}
    >
      {({ pressed }) => (
        <BaseChip
          flexDirection="row"
          alignItems="center"
          gap="sm"
          borderRadius="lg"
          py="xs"
          px="regular"
          opacity={pressed ? 0.8 : 1}
          {...props}
        >
          {LeftIcon && <LeftIcon size={16} />}
          <Text>{label}</Text>
          {RightIcon && <RightIcon size={16} />}
        </BaseChip>
      )}
    </Pressable>
  )
}
