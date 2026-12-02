import { DeleteMomentEntryBottomSheet } from '@/components/bottom-sheets/delete-moment-entry-bottom-sheet'
import { MomentEntryDetailBottomSheet } from '@/components/bottom-sheets/moment-entry-detail-bottom-sheet'
import { DeleteSwipeAction } from '@/components/swipeable/delete-swipe-action'
import { EditSwipeAction } from '@/components/swipeable/edit-swipe-action'
import { Box } from '@/components/ui/box'
import { Card, CardContent } from '@/components/ui/card'
import { PressableFeedback } from '@/components/ui/pressable-feedback'
import { SwipeableItem } from '@/components/ui/swipeable-item'
import { Text } from '@/components/ui/text'
import { EMOTION_COLORS, EMOTION_ICONS } from '@/constants/emotions'
import type { MomentEntryList } from '@/lib/supabase/data/moment-entries'
import { getMomentEntrySituationDisplayText } from '@/utils/moment-entries/moment-entry-situation'
import { useRouter } from 'expo-router'
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react'

export type MomentEntry = MomentEntryList

type MomentEntryCardContextValue = {
  openDetail: (entry: MomentEntry) => void
  openConfirmDelete: (momentEntryId: string) => void
}

const MomentEntryCardContext =
  createContext<MomentEntryCardContextValue | null>(null)

function useMomentEntryCard() {
  const context = useContext(MomentEntryCardContext)
  if (!context) {
    throw new Error(
      'MomentEntryCard must be used within MomentEntryCardProvider',
    )
  }
  return context
}

export function MomentEntryCardProvider({ children }: PropsWithChildren) {
  const [detailEntry, setDetailEntry] = useState<MomentEntry | null>(null)
  const [deleteEntryId, setDeleteEntryId] = useState<string | null>(null)

  const value = useMemo<MomentEntryCardContextValue>(
    () => ({
      openDetail: setDetailEntry,
      openConfirmDelete: setDeleteEntryId,
    }),
    [],
  )

  return (
    <MomentEntryCardContext.Provider value={value}>
      {children}
      {detailEntry && (
        <MomentEntryDetailBottomSheet
          isVisible={detailEntry !== null}
          momentEntry={detailEntry}
          onClose={() => setDetailEntry(null)}
        />
      )}
      {deleteEntryId && (
        <DeleteMomentEntryBottomSheet
          isVisible={deleteEntryId !== null}
          momentEntryId={deleteEntryId}
          onClose={() => setDeleteEntryId(null)}
        />
      )}
    </MomentEntryCardContext.Provider>
  )
}

type MomentEntryCardProps = {
  momentEntry: MomentEntry
}

export function MomentEntryCard({ momentEntry }: MomentEntryCardProps) {
  const { openDetail, openConfirmDelete } = useMomentEntryCard()
  const router = useRouter()

  const handleEditMomentEntry = useCallback(() => {
    router.push({
      pathname: '/edit-moment-entry/[id]',
      params: { id: momentEntry.id },
    })
  }, [router, momentEntry.id])

  const handleDeleteMomentEntry = useCallback(() => {
    openConfirmDelete(momentEntry.id)
  }, [momentEntry.id, openConfirmDelete])

  const situationText = getMomentEntrySituationDisplayText(momentEntry)

  return (
    <SwipeableItem
      renderLeftActions={() => <EditSwipeAction side="left" />}
      renderRightActions={() => <DeleteSwipeAction side="right" />}
      onSwipeRight={handleEditMomentEntry}
      onSwipeLeft={handleDeleteMomentEntry}
    >
      <PressableFeedback onPress={() => openDetail(momentEntry)}>
        <Card>
          <Box
            backgroundColor={EMOTION_COLORS[momentEntry.emotion]}
            width={40}
            height={40}
            alignItems="center"
            justifyContent="center"
            borderRadius="full"
          >
            <Text fontSize={20} lineHeight={24}>
              {EMOTION_ICONS[momentEntry.emotion]}
            </Text>
          </Box>

          <CardContent>
            {situationText ? (
              <Text numberOfLines={1}>{situationText}</Text>
            ) : null}
            {momentEntry.notes ? (
              <Text variant="caption" numberOfLines={1}>
                {momentEntry.notes}
              </Text>
            ) : (
              <Text variant="caption" fontStyle="italic">
                Registro sem anotações
              </Text>
            )}
          </CardContent>
        </Card>
      </PressableFeedback>
    </SwipeableItem>
  )
}
