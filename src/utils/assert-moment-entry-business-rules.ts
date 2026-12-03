import { isOtherSituationValue } from '@/constants/other-situation'
import { MomentEntryDateRequiredError } from '@/errors/moment-entry-date-required-error'
import { SituationDescriptionRequiredError } from '@/errors/situation-description-required-error'

type AssertMomentEntryBusinessRulesInput = {
  situationId: string
  situationDescription: string | undefined
  rememberDate: boolean
  date: string | undefined
}

export function assertMomentEntryBusinessRules(
  input: AssertMomentEntryBusinessRulesInput,
): void {
  if (isOtherSituationValue(input.situationId)) {
    const description = input.situationDescription?.trim() ?? ''
    if (!description) {
      throw new SituationDescriptionRequiredError()
    }
  }

  if (input.rememberDate) {
    const date = input.date?.trim() ?? ''
    if (!date) {
      throw new MomentEntryDateRequiredError()
    }
  }
}
