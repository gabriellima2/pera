import { OTHER_SITUATION_VALUE } from '@/constants/other-situation'

export type MomentEntrySituationDisplayFields = {
  situation_description: string | null
  situations: { label: string } | null
}

export type MomentEntrySituationFormFields = {
  situation_description: string | null
  situations: { id: string } | null
}

export function getMomentEntrySituationDisplayText(
  entry: MomentEntrySituationDisplayFields,
): string | null {
  const predefinedLabel = entry.situations?.label.trim()
  if (predefinedLabel) {
    return predefinedLabel
  }

  const description = entry.situation_description?.trim()
  return description || null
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
