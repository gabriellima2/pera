import type { EmotionType } from '@/@types/emotions'
import {
  EmotionItem,
  EmotionItemBadge,
  EmotionItemIcon,
} from '@/components/emotions/emotion-item'

type EntryCardEmotionBadgeProps = {
  emotion: EmotionType
}

export function EntryCardEmotionBadge({ emotion }: EntryCardEmotionBadgeProps) {
  return (
    <EmotionItem emotion={emotion}>
      <EmotionItemBadge width={40} height={40}>
        <EmotionItemIcon fontSize={20} lineHeight={24} />
      </EmotionItemBadge>
    </EmotionItem>
  )
}
