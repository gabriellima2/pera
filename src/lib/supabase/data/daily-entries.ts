// Leituras Supabase + tipos Pick do schema (sem sufixo Row/Data).
// "Hoje" do registro diário: America/Sao_Paulo via RPC (app_daily_entry_date no banco).
// React Query: src/lib/react-query/data/daily-entries.ts

import { supabaseClient } from '@/lib/supabase/client'
import type { Tables } from '@/lib/supabase/database-types'

type DailyEntry = Tables<'daily_entries'>

export const DAILY_ENTRIES_PREVIEW_LIMIT = 7

export type TodayDailyEntry = Pick<DailyEntry, 'id' | 'emotion'>
export type DailyEntryPreview = Pick<
  DailyEntry,
  'id' | 'date' | 'emotion' | 'notes'
>

export type DailyEntryList = Pick<
  DailyEntry,
  'id' | 'date' | 'emotion' | 'notes'
>

export async function fetchTodayDailyEntry(): Promise<TodayDailyEntry | null> {
  const result = await supabaseClient.rpc('get_today_daily_entry')

  if (result.error) {
    throw new Error('Erro ao buscar registro diário do dia atual')
  }

  return result.data?.[0] ?? null
}

export async function fetchLastDailyEntriesPreview(): Promise<
  DailyEntryPreview[]
> {
  const result = await supabaseClient
    .from('daily_entries')
    .select('id, date, emotion, notes')
    .order('date', { ascending: false })
    .is('deleted_at', null)
    .limit(DAILY_ENTRIES_PREVIEW_LIMIT + 1)

  if (result.error) {
    throw new Error('Erro ao buscar registros diários')
  }

  return result.data ?? []
}

export async function fetchAllDailyEntries(): Promise<DailyEntryList[]> {
  const result = await supabaseClient
    .from('daily_entries')
    .select('id, date, emotion, notes')
    .order('date', { ascending: false })
    .is('deleted_at', null)

  if (result.error) {
    throw new Error('Erro ao buscar registros diários')
  }

  return result.data ?? []
}

export async function fetchHasTodayDailyEntry(): Promise<boolean> {
  return (await fetchTodayDailyEntry()) !== null
}

export type CreateDailyEntryInput = {
  emotion: string
  notes: string | undefined
}

const CREATE_DAILY_ENTRY_ERROR_MESSAGES_MAP: Record<string, string> = {
  DEFAULT: 'Erro ao criar registro diário',
  ALREADY_EXISTS: 'Já existe um registro para o dia atual',
}

export async function createDailyEntry(
  input: CreateDailyEntryInput,
): Promise<void> {
  const result = await supabaseClient.rpc('create_daily_entry', {
    p_emotion: input.emotion,
    p_notes: (input.notes || null)!,
  })

  if (result.error) {
    const message =
      CREATE_DAILY_ENTRY_ERROR_MESSAGES_MAP[result.error.message] ||
      CREATE_DAILY_ENTRY_ERROR_MESSAGES_MAP.DEFAULT

    throw new Error(message)
  }
}
