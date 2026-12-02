// Leituras Supabase + tipos Pick do schema.
// React Query: src/lib/react-query/data/situations.ts

import { RecordsFetchError } from '@/errors/records-fetch-error'
import { supabaseClient } from '@/lib/supabase/client'
import type { Tables } from '@/lib/supabase/database-types'

type Situation = Tables<'situations'>

export type SituationOption = Pick<Situation, 'id' | 'code' | 'label'>

export async function fetchActiveSituationOptions(): Promise<
  SituationOption[]
> {
  const result = await supabaseClient
    .from('situations')
    .select('id, code, label')
    .eq('active', true)
    .order('order', { ascending: true, nullsFirst: false })

  if (result.error) {
    throw new RecordsFetchError()
  }

  return result.data ?? []
}
