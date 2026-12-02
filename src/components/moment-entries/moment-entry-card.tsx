import { DeleteMomentEntryBottomSheet } from '@/components/bottom-sheets/delete-moment-entry-bottom-sheet'
import { MomentEntryDetailBottomSheet } from '@/components/bottom-sheets/moment-entry-detail-bottom-sheet'
import { Box } from '@/components/ui/box'
import { PressableFeedback } from '@/components/ui/pressable-feedback'
import { Text } from '@/components/ui/text'
import { EMOTION_COLORS, EMOTION_ICONS } from '@/constants/emotions'
import type { MomentEntryList } from '@/lib/supabase/data/moment-entries'
import { getMomentEntrySituationDisplayText } from '@/utils/moment-entries/moment-entry-situation'
import { theme } from '@/theme'
import { useRouter } from 'expo-router'
import { Pencil, Trash2 } from 'lucide-react-native'
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from 'react'
import ReanimatedSwipeable, {
  type SwipeableMethods,
} from 'react-native-gesture-handler/ReanimatedSwipeable'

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
  const swipeableRef = useRef<SwipeableMethods>(null)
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

  const handleSwipeableOpen = useCallback(
    (direction: 'left' | 'right') => {
      swipeableRef.current?.close()
      if (direction === 'right') {
        handleEditMomentEntry()
      } else if (direction === 'left') {
        handleDeleteMomentEntry()
      }
    },
    [handleEditMomentEntry, handleDeleteMomentEntry],
  )

  const situationText = getMomentEntrySituationDisplayText(momentEntry)

  const renderLeftActions = useCallback(() => {
    return (
      <Box
        width={80}
        backgroundColor="editSwipe"
        alignItems="center"
        justifyContent="center"
        borderTopLeftRadius="lg"
        borderBottomLeftRadius="lg"
      >
        <Pencil size={24} color={theme.colors.editSwipeForeground} />
      </Box>
    )
  }, [])

  const renderRightActions = useCallback(() => {
    return (
      <Box
        width={80}
        backgroundColor="deleteSwipe"
        alignItems="center"
        justifyContent="center"
        borderTopRightRadius="lg"
        borderBottomRightRadius="lg"
      >
        <Trash2 size={24} color={theme.colors.deleteSwipeForeground} />
      </Box>
    )
  }, [])

  return (
    <ReanimatedSwipeable
      ref={swipeableRef}
      overshootLeft={false}
      overshootRight={false}
      onSwipeableOpen={handleSwipeableOpen}
      renderLeftActions={renderLeftActions}
      renderRightActions={renderRightActions}
    >
      <PressableFeedback onPress={() => openDetail(momentEntry)}>
        <Box
          backgroundColor="surface"
          p="md"
          borderRadius="lg"
          flexDirection="row"
          alignItems="center"
          gap="md"
        >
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

          <Box flex={1} gap="xs">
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
          </Box>
        </Box>
      </PressableFeedback>
    </ReanimatedSwipeable>
  )
}
