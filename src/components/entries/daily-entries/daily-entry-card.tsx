import type { EmotionType } from '@/@types/emotions'
import { EntryCardEmotionBadge } from '@/components/entries/entry-card-emotion-badge'
import { EntryCardNotesPreview } from '@/components/entries/entry-card-notes-preview'
import { DeleteSwipeAction } from '@/components/swipeable/delete-swipe-action'
import { EditSwipeAction } from '@/components/swipeable/edit-swipe-action'
import { Card, CardContent } from '@/components/ui/card'
import { PressableFeedback } from '@/components/ui/pressable-feedback'
import { SwipeableItem } from '@/components/ui/swipeable-item'
import { Text } from '@/components/ui/text'
import { formatDate } from '@/utils/date'
import { useRouter } from 'expo-router'
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react'
import { DailyEntryDetailBottomSheet } from './daily-entry-detail-bottom-sheet'
import { DeleteDailyEntryBottomSheet } from './delete-daily-entry-bottom-sheet'
import type { DailyEntry } from './types'

export type { DailyEntry } from './types'

type DailyEntryCardContextValue = {
  openDetail: (entry: DailyEntry) => void
  openConfirmDelete: (dailyEntryId: string) => void
}

const DailyEntryCardContext = createContext<DailyEntryCardContextValue | null>(
  null,
)

function useDailyEntryCard() {
  const context = useContext(DailyEntryCardContext)
  if (!context) {
    throw new Error('DailyEntryCard must be used within DailyEntryCardProvider')
  }
  return context
}

export function DailyEntryCardProvider({ children }: PropsWithChildren) {
  const [detailEntry, setDetailEntry] = useState<DailyEntry | null>(null)
  const [deleteEntryId, setDeleteEntryId] = useState<string | null>(null)

  const value = useMemo<DailyEntryCardContextValue>(
    () => ({
      openDetail: setDetailEntry,
      openConfirmDelete: setDeleteEntryId,
    }),
    [],
  )

  return (
    <DailyEntryCardContext.Provider value={value}>
      {children}
      {detailEntry && (
        <DailyEntryDetailBottomSheet
          isVisible={detailEntry !== null}
          dailyEntry={detailEntry}
          onClose={() => setDetailEntry(null)}
        />
      )}
      {deleteEntryId && (
        <DeleteDailyEntryBottomSheet
          isVisible={deleteEntryId !== null}
          dailyEntryId={deleteEntryId}
          onClose={() => setDeleteEntryId(null)}
        />
      )}
    </DailyEntryCardContext.Provider>
  )
}

type DailyEntryCardProps = {
  dailyEntry: DailyEntry
}

export function DailyEntryCard({ dailyEntry }: DailyEntryCardProps) {
  const { openDetail, openConfirmDelete } = useDailyEntryCard()
  const router = useRouter()

  const handleEditDailyEntry = useCallback(() => {
    router.push({
      pathname: '/edit-daily-entry/[id]',
      params: { id: dailyEntry.id },
    })
  }, [router, dailyEntry.id])

  const handleDeleteDailyEntry = useCallback(() => {
    openConfirmDelete(dailyEntry.id)
  }, [dailyEntry.id, openConfirmDelete])

  return (
    <SwipeableItem
      renderLeftActions={() => <EditSwipeAction side="left" />}
      renderRightActions={() => <DeleteSwipeAction side="right" />}
      onSwipeRight={handleEditDailyEntry}
      onSwipeLeft={handleDeleteDailyEntry}
    >
      <PressableFeedback onPress={() => openDetail(dailyEntry)}>
        <Card>
          <EntryCardEmotionBadge emotion={dailyEntry.emotion as EmotionType} />

          <CardContent>
            <Text>{formatDate(dailyEntry.date)}</Text>
            <EntryCardNotesPreview notes={dailyEntry.notes} />
          </CardContent>
        </Card>
      </PressableFeedback>
    </SwipeableItem>
  )
}
