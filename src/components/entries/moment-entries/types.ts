export type MomentEntry = {
  id: string
  date: string | null
  emotion: string
  notes: string | null
  situation_description: string | null
  situations: { label: string } | null
}

export type MomentEntryDetail = Omit<MomentEntry, 'id'>
