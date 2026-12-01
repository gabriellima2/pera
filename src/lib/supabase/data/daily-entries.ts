// Leituras/escritas Supabase + tipos Pick do schema (sem sufixo Row/Data).
// "Hoje" do registro diário: America/Sao_Paulo via RPC (app_daily_entry_date no banco).
// React Query: src/lib/react-query/data/daily-entries.ts

import { RecordFetchError } from '@/errors/record-fetch-error'
import { RecordsFetchError } from '@/errors/records-fetch-error'
import { RequiredIdError } from '@/errors/required-id-error'
import { supabaseClient } from '@/lib/supabase/client'
import type { Tables } from '@/lib/supabase/database-types'

type DailyEntry = Tables<'daily_entries'>
export const DAILY_ENTRIES_PREVIEW_LIMIT = 7

// Queries
export type TodayDailyEntry = Pick<DailyEntry, 'id' | 'emotion'>

export async function fetchTodayDailyEntry(): Promise<TodayDailyEntry | null> {
  const result = await supabaseClient.rpc('get_today_daily_entry')

  if (result.error) {
    throw new RecordFetchError()
  }

  return result.data?.[0] ?? null
}

export type DailyEntryPreview = Pick<
  DailyEntry,
  'id' | 'date' | 'emotion' | 'notes'
>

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
    throw new RecordsFetchError()
  }

  return result.data ?? []
}

export type DailyEntryList = Pick<
  DailyEntry,
  'id' | 'date' | 'emotion' | 'notes'
>

export async function fetchAllDailyEntries(): Promise<DailyEntryList[]> {
  const result = await supabaseClient
    .from('daily_entries')
    .select('id, date, emotion, notes')
    .order('date', { ascending: false })
    .is('deleted_at', null)

  if (result.error) {
    throw new RecordsFetchError()
  }

  return result.data ?? []
}

export async function fetchHasTodayDailyEntry(): Promise<boolean> {
  return (await fetchTodayDailyEntry()) !== null
}

export type DailyEntryToEdit = Pick<DailyEntry, 'id' | 'emotion' | 'notes'>

export async function fetchDailyEntryToEdit(
  id: string,
): Promise<DailyEntryToEdit> {
  if (!id) {
    throw new RequiredIdError()
  }

  const result = await supabaseClient
    .from('daily_entries')
    .select('id, emotion, notes')
    .eq('id', id)
    .is('deleted_at', null)
    .single()

  if (result.error) {
    throw new RecordFetchError()
  }

  return result.data
}

// Mutations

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

export type UpdateDailyEntryInput = {
  id: string
  emotion: string
  notes: string | undefined
}

const UPDATE_DAILY_ENTRY_ERROR_MESSAGES_MAP: Record<string, string> = {
  DEFAULT: 'Erro ao editar registro diário',
}

export async function updateDailyEntry(
  input: UpdateDailyEntryInput,
): Promise<void> {
  if (!input.id) {
    throw new RequiredIdError()
  }

  const result = await supabaseClient
    .from('daily_entries')
    .update({
      emotion: input.emotion,
      notes: input.notes || null,
    })
    .eq('id', input.id)
    .is('deleted_at', null)

  if (result.error) {
    const message =
      UPDATE_DAILY_ENTRY_ERROR_MESSAGES_MAP[result.error.message] ||
      UPDATE_DAILY_ENTRY_ERROR_MESSAGES_MAP.DEFAULT

    throw new Error(message)
  }
}

const DELETE_DAILY_ENTRY_ERROR_MESSAGES_MAP: Record<string, string> = {
  DEFAULT: 'Erro ao deletar registro diário',
  DAILY_ENTRY_NOT_FOUND: 'Registro diário não encontrado',
}

export async function deleteDailyEntry(id: string): Promise<void> {
  if (!id) {
    throw new RequiredIdError()
  }

  const result = await supabaseClient.rpc('delete_daily_entry', {
    p_daily_entry_id: id,
  })

  if (result.error) {
    const message =
      DELETE_DAILY_ENTRY_ERROR_MESSAGES_MAP[result.error.message] ||
      DELETE_DAILY_ENTRY_ERROR_MESSAGES_MAP.DEFAULT

    throw new Error(message)
  }
}
