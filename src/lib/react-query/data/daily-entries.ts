import {
  createDailyEntry,
  deleteDailyEntry,
  fetchAllDailyEntries,
  fetchDailyEntryToEdit,
  fetchHasTodayDailyEntry,
  fetchLastDailyEntriesPreview,
  fetchTodayDailyEntry,
  updateDailyEntry,
} from '@/lib/supabase/data/daily-entries'
import {
  type QueryClient,
  mutationOptions,
  queryOptions,
} from '@tanstack/react-query'

export type {
  CreateDailyEntryInput,
  DailyEntryList,
  DailyEntryPreview,
  DailyEntryToEdit,
  TodayDailyEntry,
  UpdateDailyEntryInput,
} from '@/lib/supabase/data/daily-entries'

export { DAILY_ENTRIES_PREVIEW_LIMIT } from '@/lib/supabase/data/daily-entries'

export const dailyEntriesQueryKeys = {
  ALL: ['daily-entries'],
  TODAY: ['today-daily-entry'],
  HAS_TODAY: ['has-today-daily-entry'],
  PREVIEW: ['daily-entries-preview'],
  GET_TO_EDIT: (id: string) => ['daily-entry-to-edit', id ?? ''],
} as const

export function todayDailyEntryQueryOptions() {
  return queryOptions({
    queryKey: dailyEntriesQueryKeys.TODAY,
    queryFn: fetchTodayDailyEntry,
  })
}

export function hasTodayDailyEntryQueryOptions() {
  return queryOptions({
    queryKey: dailyEntriesQueryKeys.HAS_TODAY,
    queryFn: fetchHasTodayDailyEntry,
  })
}

export function lastDailyEntriesPreviewQueryOptions() {
  return queryOptions({
    queryKey: dailyEntriesQueryKeys.PREVIEW,
    queryFn: fetchLastDailyEntriesPreview,
  })
}

export function allDailyEntriesQueryOptions() {
  return queryOptions({
    queryKey: dailyEntriesQueryKeys.ALL,
    queryFn: fetchAllDailyEntries,
  })
}

export function createDailyEntryMutationOptions() {
  return mutationOptions({
    mutationFn: createDailyEntry,
  })
}

export function invalidateDailyEntriesAfterCreate(queryClient: QueryClient) {
  queryClient.invalidateQueries({ queryKey: dailyEntriesQueryKeys.ALL })
  queryClient.invalidateQueries({ queryKey: dailyEntriesQueryKeys.TODAY })
  queryClient.invalidateQueries({ queryKey: dailyEntriesQueryKeys.HAS_TODAY })
  queryClient.invalidateQueries({ queryKey: dailyEntriesQueryKeys.PREVIEW })
}

export function dailyEntryToEditQueryOptions(id: string) {
  return queryOptions({
    queryKey: dailyEntriesQueryKeys.GET_TO_EDIT(id),
    queryFn: () => fetchDailyEntryToEdit(id),
  })
}

export function updateDailyEntryMutationOptions() {
  return mutationOptions({
    mutationFn: updateDailyEntry,
  })
}

export function invalidateDailyEntriesAfterEdit(
  queryClient: QueryClient,
  id: string,
) {
  queryClient.invalidateQueries({ queryKey: dailyEntriesQueryKeys.ALL })
  queryClient.invalidateQueries({ queryKey: dailyEntriesQueryKeys.TODAY })
  queryClient.invalidateQueries({ queryKey: dailyEntriesQueryKeys.PREVIEW })
  queryClient.invalidateQueries({
    queryKey: dailyEntriesQueryKeys.GET_TO_EDIT(id),
    exact: true,
  })
}

export function deleteDailyEntryMutationOptions() {
  return mutationOptions({
    mutationFn: deleteDailyEntry,
  })
}

export function invalidateDailyEntriesAfterDelete(
  queryClient: QueryClient,
  id: string,
) {
  queryClient.invalidateQueries({ queryKey: dailyEntriesQueryKeys.ALL })
  queryClient.invalidateQueries({ queryKey: dailyEntriesQueryKeys.TODAY })
  queryClient.invalidateQueries({ queryKey: dailyEntriesQueryKeys.PREVIEW })
  queryClient.invalidateQueries({
    queryKey: dailyEntriesQueryKeys.GET_TO_EDIT(id),
    exact: true,
  })
  queryClient.invalidateQueries({ queryKey: dailyEntriesQueryKeys.HAS_TODAY })
}
