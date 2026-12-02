/** Valor cliente para “Outro” (sem linha em `situations`; XOR no banco). */
export const OTHER_SITUATION_VALUE = 'other' as const

export const OTHER_SITUATION_LABEL = 'Outro'

export function isOtherSituationValue(
  value: string,
): value is typeof OTHER_SITUATION_VALUE {
  return value === OTHER_SITUATION_VALUE
}
