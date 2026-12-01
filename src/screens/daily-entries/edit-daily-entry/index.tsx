import { BackButton } from '@/components/buttons/back-button'
import {
  ScreenHeader,
  ScreenScrollView,
  ScreenTitle,
} from '@/components/private-screen/screen'
import { StateText } from '@/components/texts/state-text'
import { LoadingScreen } from '@/components/ui/loading'
import { dailyEntryToEditQueryOptions } from '@/lib/react-query/data/daily-entries'
import { useQuery } from '@tanstack/react-query'
import { useLocalSearchParams } from 'expo-router'
import { EditDailyEntryForm } from './edit-daily-entry-form'

export function EditDailyEntry() {
  const { id } = useLocalSearchParams<{ id: string }>()

  const {
    data: dailyEntry,
    isError: isErrorDailyEntry,
    isPending: isLoadingDailyEntry,
  } = useQuery(dailyEntryToEditQueryOptions(id))

  return (
    <ScreenScrollView>
      <ScreenHeader>
        <BackButton />
        <ScreenTitle>Editar registro diário</ScreenTitle>
      </ScreenHeader>
      {isLoadingDailyEntry ? (
        <LoadingScreen />
      ) : isErrorDailyEntry ? (
        <StateText>Erro ao buscar registro.</StateText>
      ) : dailyEntry ? (
        <EditDailyEntryForm dailyEntry={dailyEntry} />
      ) : null}
    </ScreenScrollView>
  )
}
