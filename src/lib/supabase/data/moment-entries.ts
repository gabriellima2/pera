// Leituras/escritas Supabase + tipos Pick do schema.
// React Query: src/lib/react-query/data/moment-entries.ts

import { isOtherSituationValue } from '@/constants/other-situation'
import { RecordFetchError } from '@/errors/record-fetch-error'
import { RecordsFetchError } from '@/errors/records-fetch-error'
import { RequiredIdError } from '@/errors/required-id-error'
import { supabaseClient } from '@/lib/supabase/client'
import type { Tables } from '@/lib/supabase/database-types'
import { assertMomentEntryBusinessRules } from '@/utils/moment-entries/assert-moment-entry-business-rules'

type MomentEntry = Tables<'moment_entries'>
type Situation = Tables<'situations'>

const COMMON_ERROR_MESSAGES = {
  SITUATION_NOT_FOUND: 'Situação não encontrada',
  MOMENT_ENTRY_NOT_FOUND: 'Registro de momento não encontrado',
}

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

export type MomentEntryToEdit = Pick<
  MomentEntry,
  'id' | 'emotion' | 'notes' | 'date' | 'situation_description'
> & {
  situations: Pick<Situation, 'id' | 'label' | 'code'> | null
}

export async function fetchMomentEntryToEdit(
  id: string,
): Promise<MomentEntryToEdit> {
  if (!id) {
    throw new RequiredIdError()
  }

  const result = await supabaseClient
    .from('moment_entries')
    .select(
      'id, emotion, notes, date, situation_description, situations ( id, label, code )',
    )
    .eq('id', id)
    .is('deleted_at', null)
    .single()

  if (result.error) {
    throw new RecordFetchError()
  }

  return result.data
}

// Mutations

export type CreateMomentEntryInput = {
  emotion: string
  situationId: string
  situationDescription: string | undefined
  rememberDate: boolean
  date: string | undefined
  notes: string | undefined
}

const CREATE_MOMENT_ENTRY_ERROR_MESSAGES_MAP: Record<string, string> = {
  DEFAULT: 'Erro ao criar registro de momento',
  SITUATION_NOT_FOUND: COMMON_ERROR_MESSAGES.SITUATION_NOT_FOUND,
}

export async function createMomentEntry(
  input: CreateMomentEntryInput,
): Promise<void> {
  assertMomentEntryBusinessRules(input)

  const date = input.date?.trim() ?? null
  const situationDescription = input.situationDescription?.trim() ?? null

  const isOther = isOtherSituationValue(input.situationId)
  const shouldRememberDate = input.rememberDate && !!date

  const result = await supabaseClient.rpc('create_moment_entry', {
    p_emotion: input.emotion,
    p_situation_id: isOther ? null : input.situationId,
    p_situation_description: isOther ? situationDescription : null,
    p_date: shouldRememberDate ? date : null,
    p_notes: input.notes?.trim() ?? null,
  })

  if (result.error) {
    const message =
      CREATE_MOMENT_ENTRY_ERROR_MESSAGES_MAP[result.error.message] ||
      CREATE_MOMENT_ENTRY_ERROR_MESSAGES_MAP.DEFAULT

    throw new Error(message)
  }
}

export type EditMomentEntryInput = {
  id: string
  emotion: string
  situationId: string
  situationDescription: string | undefined
  rememberDate: boolean
  date: string | undefined
  notes: string | undefined
}

const EDIT_MOMENT_ENTRY_ERROR_MESSAGES_MAP: Record<string, string> = {
  DEFAULT: 'Erro ao editar registro de momento',
  SITUATION_NOT_FOUND: COMMON_ERROR_MESSAGES.SITUATION_NOT_FOUND,
  MOMENT_ENTRY_NOT_FOUND: COMMON_ERROR_MESSAGES.MOMENT_ENTRY_NOT_FOUND,
}

export async function editMomentEntry(
  input: EditMomentEntryInput,
): Promise<void> {
  if (!input.id) {
    throw new RequiredIdError()
  }

  assertMomentEntryBusinessRules(input)

  const date = input.date?.trim() ?? null
  const situationDescription = input.situationDescription?.trim() ?? null

  const isOther = isOtherSituationValue(input.situationId)
  const shouldRememberDate = input.rememberDate && !!date

  const result = await supabaseClient.rpc('edit_moment_entry', {
    p_moment_entry_id: input.id,
    p_emotion: input.emotion,
    p_situation_id: isOther ? null : input.situationId,
    p_situation_description: isOther ? situationDescription : null,
    p_date: shouldRememberDate ? date : null,
    p_notes: input.notes?.trim() ?? null,
  })

  if (result.error) {
    const message =
      EDIT_MOMENT_ENTRY_ERROR_MESSAGES_MAP[result.error.message] ||
      EDIT_MOMENT_ENTRY_ERROR_MESSAGES_MAP.DEFAULT

    throw new Error(message)
  }
}

const DELETE_MOMENT_ENTRY_ERROR_MESSAGES_MAP: Record<string, string> = {
  DEFAULT: 'Erro ao deletar registro de momento',
  MOMENT_ENTRY_NOT_FOUND: COMMON_ERROR_MESSAGES.MOMENT_ENTRY_NOT_FOUND,
}

export async function deleteMomentEntry(id: string): Promise<void> {
  if (!id) {
    throw new RequiredIdError()
  }

  const result = await supabaseClient.rpc('delete_moment_entry', {
    p_moment_entry_id: id,
  })

  if (result.error) {
    const message =
      DELETE_MOMENT_ENTRY_ERROR_MESSAGES_MAP[result.error.message] ||
      DELETE_MOMENT_ENTRY_ERROR_MESSAGES_MAP.DEFAULT

    throw new Error(message)
  }
}
