import { BackButton } from '@/components/buttons/back-button'
import {
  ScreenHeader,
  ScreenScrollView,
  ScreenTitle,
} from '@/components/private-screen/screen'
import { StateText } from '@/components/texts/state-text'
import { LoadingScreen } from '@/components/ui/loading'
import { hasTodayDailyEntryQueryOptions } from '@/lib/react-query/data/daily-entries'
import { useQuery } from '@tanstack/react-query'
import { useLocalSearchParams } from 'expo-router'
import { CreateDailyEntryForm } from './create-daily-entry-form'

export function CreateDailyEntry() {
  const { emotion } = useLocalSearchParams<{ emotion: string }>()

  const {
    data: hasTodayDailyEntry,
    isError: isErrorHasTodayDailyEntry,
    isPending: isLoadingHasTodayDailyEntry,
  } = useQuery(hasTodayDailyEntryQueryOptions())

  return (
    <ScreenScrollView>
      <ScreenHeader>
        <BackButton />
        <ScreenTitle>Novo registro diário</ScreenTitle>
      </ScreenHeader>
      {isLoadingHasTodayDailyEntry ? (
        <LoadingScreen />
      ) : isErrorHasTodayDailyEntry ? (
        <StateText>
          Erro ao buscar se existe um registro diário para hoje.
        </StateText>
      ) : hasTodayDailyEntry ? (
        <StateText>Você já possui um registro diário para hoje.</StateText>
      ) : (
        <CreateDailyEntryForm emotion={emotion} />
      )}
    </ScreenScrollView>
  )
}
