import { fetchAllMomentEntries } from '@/lib/supabase/data/moment-entries'
import { queryOptions } from '@tanstack/react-query'

export type { MomentEntryList } from '@/lib/supabase/data/moment-entries'

export const momentEntriesQueryKeys = {
  ALL: ['moment-entries'],
} as const

export function allMomentEntriesQueryOptions() {
  return queryOptions({
    queryKey: momentEntriesQueryKeys.ALL,
    queryFn: fetchAllMomentEntries,
  })
}
