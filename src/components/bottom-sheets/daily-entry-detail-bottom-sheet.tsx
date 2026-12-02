import type { EmotionType } from '@/@types/emotions'
import {
  EmotionItem,
  EmotionItemBadge,
  EmotionItemIcon,
  EmotionItemLabel,
} from '@/components/emotions/emotion-item'
import { BottomSheet } from '@/components/ui/bottom-sheet'
import { Box } from '@/components/ui/box'
import { LabeledValue } from '@/components/ui/labeled-value'
import { Text } from '@/components/ui/text'
import { TextOrFallback } from '@/components/ui/text-or-fallback'
import { theme } from '@/theme'
import { formatDate } from '@/utils/date'
import { ScrollView } from 'react-native-gesture-handler'

type DailyEntryDetailBottomSheetProps = {
  isVisible: boolean
  onClose: () => void
  dailyEntry: {
    date: string
    emotion: string
    notes: string | null
  }
}

export function DailyEntryDetailBottomSheet({
  isVisible,
  onClose,
  dailyEntry,
}: DailyEntryDetailBottomSheetProps) {
  return (
    <BottomSheet isVisible={isVisible} onClose={onClose}>
      <Box gap="xl">
        <EmotionItem
          emotion={dailyEntry.emotion as EmotionType}
          alignItems="center"
          gap="md"
        >
          <EmotionItemBadge width={80} height={80}>
            <EmotionItemIcon fontSize={36} lineHeight={40} />
          </EmotionItemBadge>
          <Box alignItems="center" gap="xs">
            <EmotionItemLabel variant="title" />
            <Text variant="bodyMuted">
              {formatDate(dailyEntry.date, "EEEE, dd 'de' MMMM 'de' yyyy")}
            </Text>
          </Box>
        </EmotionItem>

        <LabeledValue label="Anotações">
          <ScrollView
            style={{ maxHeight: 160, paddingRight: theme.spacing.md }}
            nestedScrollEnabled
            showsVerticalScrollIndicator
          >
            <TextOrFallback
              value={dailyEntry.notes}
              fallback="Registro sem anotações"
              variant="bodyMuted"
            />
          </ScrollView>
        </LabeledValue>
      </Box>
    </BottomSheet>
  )
}
