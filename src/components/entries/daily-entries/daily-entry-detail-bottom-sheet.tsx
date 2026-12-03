import type { EmotionType } from '@/@types/emotions'
import { EntryDetailBottomSheet } from '@/components/entries/entry-detail-bottom-sheet'
import { EntryDetailEmotionHeader } from '@/components/entries/entry-detail-emotion-header'
import { EntryDetailNotesSection } from '@/components/entries/entry-detail-notes-section'
import type { DailyEntryDetail } from './types'

export type { DailyEntryDetail } from './types'

type DailyEntryDetailBottomSheetProps = {
  isVisible: boolean
  onClose: () => void
  dailyEntry: DailyEntryDetail
}

export function DailyEntryDetailBottomSheet({
  isVisible,
  onClose,
  dailyEntry,
}: DailyEntryDetailBottomSheetProps) {
  return (
    <EntryDetailBottomSheet isVisible={isVisible} onClose={onClose}>
      <EntryDetailEmotionHeader
        emotion={dailyEntry.emotion as EmotionType}
        date={dailyEntry.date}
      />
      <EntryDetailNotesSection notes={dailyEntry.notes} />
    </EntryDetailBottomSheet>
  )
}
