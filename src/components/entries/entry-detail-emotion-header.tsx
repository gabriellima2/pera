import type { EmotionType } from '@/@types/emotions'
import {
  EmotionItem,
  EmotionItemBadge,
  EmotionItemIcon,
  EmotionItemLabel,
} from '@/components/emotions/emotion-item'
import { Box } from '@/components/ui/box'
import { Text } from '@/components/ui/text'
import { formatDate } from '@/utils/date'

type EntryDetailEmotionHeaderProps = {
  emotion: EmotionType
  date?: string | null
}

export function EntryDetailEmotionHeader({
  emotion,
  date,
}: EntryDetailEmotionHeaderProps) {
  return (
    <EmotionItem emotion={emotion} alignItems="center" gap="md">
      <EmotionItemBadge width={80} height={80}>
        <EmotionItemIcon fontSize={36} lineHeight={40} />
      </EmotionItemBadge>
      <Box alignItems="center" gap="xs">
        <EmotionItemLabel variant="title" />
        {date ? (
          <Text variant="bodyMuted">
            {formatDate(date, "EEEE, dd 'de' MMMM 'de' yyyy")}
          </Text>
        ) : null}
      </Box>
    </EmotionItem>
  )
}
