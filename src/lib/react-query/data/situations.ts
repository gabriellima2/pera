import { fetchActiveSituationOptions } from '@/lib/supabase/data/situations'
import { queryOptions } from '@tanstack/react-query'

export type { SituationOption } from '@/lib/supabase/data/situations'

export const situationsQueryKeys = {
  OPTIONS: ['situations-options'],
} as const

export function situationOptionsQueryOptions() {
  return queryOptions({
    queryKey: situationsQueryKeys.OPTIONS,
    queryFn: fetchActiveSituationOptions,
  })
}
