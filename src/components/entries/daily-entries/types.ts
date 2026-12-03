export type DailyEntry = {
  id: string
  date: string
  emotion: string
  notes: string | null
}

export type DailyEntryDetail = Omit<DailyEntry, 'id'>
