import type { EmotionType } from '@/@types/emotions'
import { EMOTIONS } from '@/constants/emotions'
import { theme } from '@/theme'
import { Fragment, type ComponentProps, type ReactNode } from 'react'
import { ScrollView } from 'react-native'

type EmotionHorizontalListProps = Omit<
  ComponentProps<typeof ScrollView>,
  'children'
> & {
  renderItem: (emotion: EmotionType) => ReactNode
}

export function EmotionHorizontalList({
  contentContainerStyle,
  renderItem,
  ...props
}: EmotionHorizontalListProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={{ marginHorizontal: -theme.spacing.md }}
      contentContainerStyle={[
        {
          gap: theme.spacing.md,
          paddingHorizontal: theme.spacing.md,
        },
        contentContainerStyle,
      ]}
      {...props}
    >
      {EMOTIONS.map((emotion) => (
        <Fragment key={emotion}>{renderItem(emotion)}</Fragment>
      ))}
    </ScrollView>
  )
}
