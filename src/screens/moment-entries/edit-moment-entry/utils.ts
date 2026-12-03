import { OTHER_SITUATION_VALUE } from '@/constants/other-situation'

type MomentEntrySituationFormFields = {
  situation_description: string | null
  situations: { id: string } | null
}

export function getMomentEntrySituationFormDefaults(
  entry: MomentEntrySituationFormFields,
): { situationId: string; situationDescription: string } {
  return {
    situationId: entry.situations?.id ?? OTHER_SITUATION_VALUE,
    situationDescription: entry.situations
      ? ''
      : (entry.situation_description ?? ''),
  }
}
