import { BackButton } from '@/components/buttons/back-button'
import {
  ScreenHeader,
  ScreenScrollView,
  ScreenTitle,
} from '@/components/private-screen/screen'
import { StateText } from '@/components/texts/state-text'
import { LoadingScreen } from '@/components/ui/loading'
import { useSituationSelectOptions } from '@/hooks/data/situation-select-options'
import { CreateMomentEntryForm } from './create-moment-entry-form'

export function CreateMomentEntry() {
  const {
    data: situationOptions,
    isError: isErrorSituationOptions,
    isPending: isLoadingSituationOptions,
  } = useSituationSelectOptions()

  return (
    <ScreenScrollView>
      <ScreenHeader>
        <BackButton />
        <ScreenTitle>Novo registro de momento</ScreenTitle>
      </ScreenHeader>
      {isLoadingSituationOptions ? (
        <LoadingScreen />
      ) : isErrorSituationOptions ? (
        <StateText>Erro ao buscar opções de situação.</StateText>
      ) : (
        <CreateMomentEntryForm situationOptions={situationOptions} />
      )}
    </ScreenScrollView>
  )
}
