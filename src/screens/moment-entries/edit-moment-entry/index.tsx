import { BackButton } from '@/components/buttons/back-button'
import {
  ScreenHeader,
  ScreenScrollView,
  ScreenTitle,
} from '@/components/private-screen/screen'
import { StateText } from '@/components/texts/state-text'
import { LoadingScreen } from '@/components/ui/loading'
import { useSituationSelectOptions } from '@/hooks/data/situation-select-options'
import { momentEntryToEditQueryOptions } from '@/lib/react-query/data/moment-entries'
import { useQuery } from '@tanstack/react-query'
import { useLocalSearchParams } from 'expo-router'
import { EditMomentEntryForm } from './edit-moment-entry-form'

export function EditMomentEntry() {
  const { id } = useLocalSearchParams<{ id: string }>()

  const {
    data: momentEntry,
    isError: isErrorMomentEntry,
    isPending: isLoadingMomentEntry,
  } = useQuery(momentEntryToEditQueryOptions(id))

  const {
    data: situationOptions,
    isError: isErrorSituationOptions,
    isPending: isLoadingSituationOptions,
  } = useSituationSelectOptions()

  const isLoading = isLoadingMomentEntry || isLoadingSituationOptions
  const isError = isErrorMomentEntry || isErrorSituationOptions

  return (
    <ScreenScrollView>
      <ScreenHeader>
        <BackButton />
        <ScreenTitle>Editar registro de momento</ScreenTitle>
      </ScreenHeader>
      {isLoading ? (
        <LoadingScreen />
      ) : isError ? (
        <StateText>Erro ao buscar dados.</StateText>
      ) : momentEntry && situationOptions ? (
        <EditMomentEntryForm
          momentEntry={momentEntry}
          situationOptions={situationOptions}
        />
      ) : null}
    </ScreenScrollView>
  )
}
