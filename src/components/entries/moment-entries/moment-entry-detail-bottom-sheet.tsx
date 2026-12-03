import type { EmotionType } from '@/@types/emotions'
import { EntryDetailBottomSheet } from '@/components/entries/entry-detail-bottom-sheet'
import { EntryDetailEmotionHeader } from '@/components/entries/entry-detail-emotion-header'
import { EntryDetailNotesSection } from '@/components/entries/entry-detail-notes-section'
import { Box } from '@/components/ui/box'
import { LabeledValue } from '@/components/ui/labeled-value'
import { TextOrFallback } from '@/components/ui/text-or-fallback'
import type { MomentEntryDetail } from './types'
import { getMomentEntrySituationDisplayText } from './utils'

export type { MomentEntryDetail } from './types'

type MomentEntryDetailBottomSheetProps = {
  isVisible: boolean
  onClose: () => void
  momentEntry: MomentEntryDetail
}

export function MomentEntryDetailBottomSheet({
  isVisible,
  onClose,
  momentEntry,
}: MomentEntryDetailBottomSheetProps) {
  const situationText = getMomentEntrySituationDisplayText(momentEntry)

  return (
    <EntryDetailBottomSheet isVisible={isVisible} onClose={onClose}>
      <EntryDetailEmotionHeader
        emotion={momentEntry.emotion as EmotionType}
        date={momentEntry.date}
      />
      <Box gap="sm">
        <LabeledValue label="Situação">
          <TextOrFallback
            value={situationText}
            fallback="Registro sem situação"
            variant="bodyMuted"
          />
        </LabeledValue>
        <EntryDetailNotesSection notes={momentEntry.notes} />
      </Box>
    </EntryDetailBottomSheet>
  )
}
