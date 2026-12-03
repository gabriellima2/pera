type MomentEntrySituationDisplayFields = {
  situation_description: string | null
  situations: { label: string } | null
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
