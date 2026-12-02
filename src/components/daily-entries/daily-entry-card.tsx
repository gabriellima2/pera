import type { EmotionType } from '@/@types/emotions'
import { DailyEntryDetailBottomSheet } from '@/components/bottom-sheets/daily-entry-detail-bottom-sheet'
import { DeleteDailyEntryBottomSheet } from '@/components/bottom-sheets/delete-daily-entry-bottom-sheet'
import {
  EmotionItem,
  EmotionItemBadge,
  EmotionItemIcon,
} from '@/components/emotions/emotion-item'
import { DeleteSwipeAction } from '@/components/swipeable/delete-swipe-action'
import { EditSwipeAction } from '@/components/swipeable/edit-swipe-action'
import { Card, CardContent } from '@/components/ui/card'
import { PressableFeedback } from '@/components/ui/pressable-feedback'
import { SwipeableItem } from '@/components/ui/swipeable-item'
import { TextOrFallback } from '@/components/ui/text-or-fallback'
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

export type DailyEntry = {
  id: string
  date: string
  emotion: string
  notes: string | null
}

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
          <EmotionItem emotion={dailyEntry.emotion as EmotionType}>
            <EmotionItemBadge width={40} height={40}>
              <EmotionItemIcon fontSize={20} lineHeight={24} />
            </EmotionItemBadge>
          </EmotionItem>

          <CardContent>
            <Text>{formatDate(dailyEntry.date)}</Text>
            <TextOrFallback
              value={dailyEntry.notes}
              fallback="Registro sem anotações"
              variant="caption"
              numberOfLines={1}
            />
          </CardContent>
        </Card>
      </PressableFeedback>
    </SwipeableItem>
  )
}
