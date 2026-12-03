import { Box, type BoxProps } from '@/components/ui/box'
import { Text, type TextProps } from '@/components/ui/text'
import { PADDING_BOTTOM_TAB_BAR_HEIGHT } from '@/constants/styles'
import { theme } from '@/theme'
import { useCallback, type ComponentProps } from 'react'
import {
  FlatList,
  ScrollView,
  type FlatListProps,
  type ListRenderItemInfo,
} from 'react-native'

export function Screen({
  bottomTabSpacing = false,
  style,
  ...props
}: BoxProps & { bottomTabSpacing?: boolean }) {
  return (
    <Box
      flex={1}
      px="md"
      pt="sm"
      backgroundColor="background"
      style={[
        {
          paddingBottom: bottomTabSpacing
            ? PADDING_BOTTOM_TAB_BAR_HEIGHT
            : undefined,
        },
        style,
      ]}
      {...props}
    />
  )
}

export function ScreenScrollView({
  contentContainerStyle,
  style,
  bottomTabSpacing = false,
  ...props
}: ComponentProps<typeof ScrollView> & { bottomTabSpacing?: boolean }) {
  return (
    <ScrollView
      style={[{ flex: 1 }, style]}
      contentContainerStyle={[
        {
          flexGrow: 1,
          paddingHorizontal: theme.spacing.md,
          paddingTop: theme.spacing.sm,
          paddingBottom: bottomTabSpacing
            ? PADDING_BOTTOM_TAB_BAR_HEIGHT
            : theme.spacing.md,
          backgroundColor: theme.colors.background,
        },
        contentContainerStyle,
      ]}
      keyboardShouldPersistTaps="handled"
      {...props}
    />
  )
}

export function ScreenSurface({ style, ...props }: BoxProps) {
  return <Box backgroundColor="surface" py="lg" px="md" gap="lg" {...props} />
}

export function ScreenHeader(props: BoxProps) {
  return (
    <Box
      gap="md"
      flexDirection="row"
      alignItems="center"
      alignSelf="stretch"
      minWidth={0}
      pb="lg"
      {...props}
    />
  )
}

export function ScreenTitle(props: TextProps) {
  return <Text variant="title" flexShrink={1} {...props} />
}

export function ScreenList(props: BoxProps) {
  return <Box gap="sm" {...props} />
}

export function ScreenFlatList<T>({
  contentContainerStyle,
  bottomTabSpacing = false,
  renderItem,
  ...props
}: FlatListProps<T> & { bottomTabSpacing?: boolean }) {
  const wrapperRenderItem = useCallback(
    (info: ListRenderItemInfo<T>) => <Box mb="sm">{renderItem?.(info)}</Box>,
    [renderItem],
  )

  return (
    <FlatList
      contentContainerStyle={[
        {
          paddingHorizontal: theme.spacing.md,
          paddingVertical: theme.spacing.sm,
          paddingBottom: bottomTabSpacing
            ? PADDING_BOTTOM_TAB_BAR_HEIGHT
            : undefined,
        },
        contentContainerStyle,
      ]}
      renderItem={wrapperRenderItem}
      {...props}
    />
  )
}
