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
import { getMomentEntrySituationDisplayText } from '@/utils/moment-entries/moment-entry-situation'
import { ScrollView } from 'react-native-gesture-handler'

type MomentEntryDetailBottomSheetProps = {
  isVisible: boolean
  onClose: () => void
  momentEntry: {
    emotion: string
    notes: string | null
    date: string | null
    situation_description: string | null
    situations: { label: string } | null
  }
}

export function MomentEntryDetailBottomSheet({
  isVisible,
  onClose,
  momentEntry,
}: MomentEntryDetailBottomSheetProps) {
  const situationText = getMomentEntrySituationDisplayText(momentEntry)

  return (
    <BottomSheet isVisible={isVisible} onClose={onClose}>
      <Box gap="xl">
        <EmotionItem
          emotion={momentEntry.emotion as EmotionType}
          alignItems="center"
          gap="md"
        >
          <EmotionItemBadge width={80} height={80}>
            <EmotionItemIcon fontSize={36} lineHeight={40} />
          </EmotionItemBadge>
          <Box alignItems="center" gap="xs">
            <EmotionItemLabel variant="title" />
            {momentEntry.date ? (
              <Text variant="bodyMuted">
                {formatDate(momentEntry.date, "EEEE, dd 'de' MMMM 'de' yyyy")}
              </Text>
            ) : null}
          </Box>
        </EmotionItem>

        <Box gap="sm">
          <LabeledValue label="Situação">
            <TextOrFallback
              value={situationText}
              fallback="Registro sem situação"
              variant="bodyMuted"
            />
          </LabeledValue>

          <LabeledValue label="Anotações">
            <ScrollView
              style={{ maxHeight: 160, paddingRight: theme.spacing.md }}
              nestedScrollEnabled
              showsVerticalScrollIndicator
            >
              <TextOrFallback
                value={momentEntry.notes}
                fallback="Registro sem anotações"
                variant="bodyMuted"
              />
            </ScrollView>
          </LabeledValue>
        </Box>
      </Box>
    </BottomSheet>
  )
}
