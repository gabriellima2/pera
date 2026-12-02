import {
  createMomentEntry,
  deleteMomentEntry,
  editMomentEntry,
  fetchAllMomentEntries,
  fetchMomentEntryToEdit,
} from '@/lib/supabase/data/moment-entries'
import {
  type QueryClient,
  mutationOptions,
  queryOptions,
} from '@tanstack/react-query'

export type {
  CreateMomentEntryInput,
  EditMomentEntryInput,
  MomentEntryList,
  MomentEntryToEdit,
} from '@/lib/supabase/data/moment-entries'

export const momentEntriesQueryKeys = {
  ALL: ['moment-entries'],
  GET_TO_EDIT: (id: string) => ['moment-entry-to-edit', id ?? ''],
} as const

export function allMomentEntriesQueryOptions() {
  return queryOptions({
    queryKey: momentEntriesQueryKeys.ALL,
    queryFn: fetchAllMomentEntries,
  })
}

export function momentEntryToEditQueryOptions(id: string) {
  return queryOptions({
    queryKey: momentEntriesQueryKeys.GET_TO_EDIT(id),
    queryFn: () => fetchMomentEntryToEdit(id),
  })
}

export function createMomentEntryMutationOptions() {
  return mutationOptions({
    mutationFn: createMomentEntry,
  })
}

export function editMomentEntryMutationOptions() {
  return mutationOptions({
    mutationFn: editMomentEntry,
  })
}

export function invalidateMomentEntriesAfterCreate(queryClient: QueryClient) {
  queryClient.invalidateQueries({ queryKey: momentEntriesQueryKeys.ALL })
}

export function invalidateMomentEntriesAfterEdit(
  queryClient: QueryClient,
  id: string,
) {
  queryClient.invalidateQueries({ queryKey: momentEntriesQueryKeys.ALL })
  queryClient.invalidateQueries({
    queryKey: momentEntriesQueryKeys.GET_TO_EDIT(id),
    exact: true,
  })
}

export function deleteMomentEntryMutationOptions() {
  return mutationOptions({
    mutationFn: deleteMomentEntry,
  })
}

export function invalidateMomentEntriesAfterDelete(
  queryClient: QueryClient,
  id: string,
) {
  queryClient.invalidateQueries({ queryKey: momentEntriesQueryKeys.ALL })
  queryClient.invalidateQueries({
    queryKey: momentEntriesQueryKeys.GET_TO_EDIT(id),
    exact: true,
  })
}
