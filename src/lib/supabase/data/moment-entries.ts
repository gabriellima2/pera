// Leituras Supabase + tipos Pick do schema.
// React Query: src/lib/react-query/data/moment-entries.ts

import { RecordsFetchError } from '@/errors/records-fetch-error'
import { supabaseClient } from '@/lib/supabase/client'
import type { Tables } from '@/lib/supabase/database-types'

type MomentEntry = Tables<'moment_entries'>
type Situation = Tables<'situations'>

export type MomentEntryList = Pick<
  MomentEntry,
  'id' | 'date' | 'situation_description' | 'emotion' | 'notes'
> & {
  situations: Pick<Situation, 'id' | 'label' | 'code'> | null
}

export async function fetchAllMomentEntries(): Promise<MomentEntryList[]> {
  const result = await supabaseClient
    .from('moment_entries')
    .select(
      'id, date, situation_description, emotion, notes, situations ( id, label, code )',
    )
    .is('deleted_at', null)
    .order('created_at', { ascending: false })

  if (result.error) {
    throw new RecordsFetchError()
  }

  return result.data ?? []
}
