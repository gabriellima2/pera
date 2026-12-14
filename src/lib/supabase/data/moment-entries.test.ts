import { OTHER_SITUATION_VALUE } from '@/constants/other-situation'
import { MomentEntryDateRequiredError } from '@/errors/moment-entry-date-required-error'
import { RecordFetchError } from '@/errors/record-fetch-error'
import { RecordsFetchError } from '@/errors/records-fetch-error'
import { RequiredIdError } from '@/errors/required-id-error'
import { SituationDescriptionRequiredError } from '@/errors/situation-description-required-error'
import { supabaseClient } from '@/lib/supabase/client'
import {
  createMomentEntry,
  deleteMomentEntry,
  editMomentEntry,
  fetchAllMomentEntries,
  fetchMomentEntryToEdit,
} from '@/lib/supabase/data/moment-entries'

jest.mock('@/lib/supabase/client', () => ({
  supabaseClient: {
    rpc: jest.fn(),
    from: jest.fn(),
  },
}))

const mockRpc = supabaseClient.rpc as jest.Mock
const mockFrom = supabaseClient.from as jest.Mock

function createQueryChain(resolvedValue: unknown) {
  const chain: Record<string, jest.Mock> = {}
  const methods = ['select', 'is', 'order', 'eq']
  for (const method of methods) {
    chain[method] = jest.fn(() => chain)
  }
  chain.single = jest.fn().mockResolvedValue(resolvedValue)
  Object.assign(chain, {
    then: (onFulfilled: (v: unknown) => unknown) =>
      Promise.resolve(resolvedValue).then(onFulfilled),
  })
  return chain
}

describe('moment-entries data layer', () => {
  describe('fetchAllMomentEntries & fetchMomentEntryToEdit', () => {
    it('returns moment entries on success (or [] when null) and throws RecordsFetchError on error', async () => {
      const rows = [
        {
          id: 'm1',
          date: '2026-12-14',
          situation_description: null,
          emotion: 'calm',
          notes: null,
          situations: { id: 's1', label: 'Trabalho', code: 'work' },
        },
      ]
      mockFrom.mockReturnValueOnce(
        createQueryChain({ data: rows, error: null }),
      )
      await expect(fetchAllMomentEntries()).resolves.toEqual(rows)

      mockFrom.mockReturnValueOnce(
        createQueryChain({ data: null, error: null }),
      )
      await expect(fetchAllMomentEntries()).resolves.toEqual([])

      mockFrom.mockReturnValueOnce(
        createQueryChain({ data: null, error: { message: 'fail' } }),
      )
      await expect(fetchAllMomentEntries()).rejects.toThrow(RecordsFetchError)
    })

    it('throws RequiredIdError when fetchMomentEntryToEdit id is empty', async () => {
      await expect(fetchMomentEntryToEdit('')).rejects.toThrow(RequiredIdError)
    })

    it('returns entry on success and throws RecordFetchError when fetchMomentEntryToEdit fails', async () => {
      const entry = {
        id: 'm1',
        emotion: 'calm',
        notes: null,
        date: null,
        situation_description: null,
        situations: null,
      }
      mockFrom.mockReturnValueOnce(
        createQueryChain({ data: entry, error: null }),
      )
      await expect(fetchMomentEntryToEdit('m1')).resolves.toEqual(entry)

      mockFrom.mockReturnValueOnce(
        createQueryChain({ data: null, error: { message: 'not found' } }),
      )
      await expect(fetchMomentEntryToEdit('m1')).rejects.toThrow(
        RecordFetchError,
      )
    })
  })

  describe('createMomentEntry', () => {
    it('enforces business rules before calling rpc', async () => {
      await expect(
        createMomentEntry({
          emotion: 'happy',
          situationId: OTHER_SITUATION_VALUE,
          situationDescription: '   ',
          rememberDate: false,
          date: undefined,
          notes: undefined,
        }),
      ).rejects.toThrow(SituationDescriptionRequiredError)

      await expect(
        createMomentEntry({
          emotion: 'happy',
          situationId: 'sit-1',
          situationDescription: undefined,
          rememberDate: true,
          date: '',
          notes: undefined,
        }),
      ).rejects.toThrow(MomentEntryDateRequiredError)

      expect(mockRpc).not.toHaveBeenCalled()
    })

    it('sends p_situation_id=null when "other" and trims text fields', async () => {
      mockRpc.mockResolvedValueOnce({ error: null })

      await createMomentEntry({
        emotion: 'anxious',
        situationId: OTHER_SITUATION_VALUE,
        situationDescription: '  Apresentação  ',
        rememberDate: true,
        date: ' 2026-12-14 ',
        notes: '  Respiração ajudou  ',
      })

      expect(mockRpc).toHaveBeenCalledWith('create_moment_entry', {
        p_emotion: 'anxious',
        p_situation_id: null,
        p_situation_description: 'Apresentação',
        p_date: '2026-12-14',
        p_notes: 'Respiração ajudou',
      })
    })

    it('sends p_situation_description=null and p_date=null for standard situation without rememberDate', async () => {
      mockRpc.mockResolvedValueOnce({ error: null })

      await createMomentEntry({
        emotion: 'calm',
        situationId: 'sit-1',
        situationDescription: 'ignored',
        rememberDate: false,
        date: '2026-12-14',
        notes: undefined,
      })

      expect(mockRpc).toHaveBeenCalledWith('create_moment_entry', {
        p_emotion: 'calm',
        p_situation_id: 'sit-1',
        p_situation_description: null,
        p_date: null,
        p_notes: null,
      })
    })

    it('throws an error when rpc returns SITUATION_NOT_FOUND or unknown error', async () => {
      mockRpc.mockResolvedValueOnce({
        error: { message: 'SITUATION_NOT_FOUND' },
      })
      await expect(
        createMomentEntry({
          emotion: 'calm',
          situationId: 'sit-1',
          situationDescription: undefined,
          rememberDate: false,
          date: undefined,
          notes: undefined,
        }),
      ).rejects.toThrow(Error)

      mockRpc.mockResolvedValueOnce({
        error: { message: 'UNKNOWN' },
      })
      await expect(
        createMomentEntry({
          emotion: 'calm',
          situationId: 'sit-1',
          situationDescription: undefined,
          rememberDate: false,
          date: undefined,
          notes: undefined,
        }),
      ).rejects.toThrow(Error)
    })
  })

  describe('editMomentEntry', () => {
    it('throws RequiredIdError when id is empty', async () => {
      await expect(
        editMomentEntry({
          id: '',
          emotion: 'calm',
          situationId: 'sit-1',
          situationDescription: undefined,
          rememberDate: false,
          date: undefined,
          notes: undefined,
        }),
      ).rejects.toThrow(RequiredIdError)
    })

    it('calls edit_moment_entry rpc with normalized fields for "other" and standard situations', async () => {
      mockRpc.mockResolvedValueOnce({ error: null })
      await editMomentEntry({
        id: 'm1',
        emotion: 'anxious',
        situationId: OTHER_SITUATION_VALUE,
        situationDescription: '  Trânsito  ',
        rememberDate: true,
        date: ' 2026-12-14 ',
        notes: '  Nota  ',
      })
      expect(mockRpc).toHaveBeenCalledWith('edit_moment_entry', {
        p_moment_entry_id: 'm1',
        p_emotion: 'anxious',
        p_situation_id: null,
        p_situation_description: 'Trânsito',
        p_date: '2026-12-14',
        p_notes: 'Nota',
      })

      mockRpc.mockResolvedValueOnce({ error: null })
      await editMomentEntry({
        id: 'm1',
        emotion: 'calm',
        situationId: 'sit-1',
        situationDescription: 'ignored',
        rememberDate: false,
        date: undefined,
        notes: undefined,
      })
      expect(mockRpc).toHaveBeenCalledWith('edit_moment_entry', {
        p_moment_entry_id: 'm1',
        p_emotion: 'calm',
        p_situation_id: 'sit-1',
        p_situation_description: null,
        p_date: null,
        p_notes: null,
      })
    })

    it('throws an error when rpc returns MOMENT_ENTRY_NOT_FOUND or unknown error', async () => {
      mockRpc.mockResolvedValueOnce({
        error: { message: 'MOMENT_ENTRY_NOT_FOUND' },
      })

      await expect(
        editMomentEntry({
          id: 'm1',
          emotion: 'calm',
          situationId: 'sit-1',
          situationDescription: undefined,
          rememberDate: false,
          date: undefined,
          notes: undefined,
        }),
      ).rejects.toThrow(Error)

      mockRpc.mockResolvedValueOnce({
        error: { message: 'UNKNOWN' },
      })

      await expect(
        editMomentEntry({
          id: 'm1',
          emotion: 'calm',
          situationId: 'sit-1',
          situationDescription: undefined,
          rememberDate: false,
          date: undefined,
          notes: undefined,
        }),
      ).rejects.toThrow(Error)
    })
  })

  describe('deleteMomentEntry', () => {
    it('throws RequiredIdError when id is empty', async () => {
      await expect(deleteMomentEntry('')).rejects.toThrow(RequiredIdError)
    })

    it('calls delete_moment_entry rpc on success', async () => {
      mockRpc.mockResolvedValueOnce({ error: null })
      await expect(deleteMomentEntry('m1')).resolves.toBeUndefined()
      expect(mockRpc).toHaveBeenCalledWith('delete_moment_entry', {
        p_moment_entry_id: 'm1',
      })
    })

    it('throws an error when delete_moment_entry rpc fails', async () => {
      mockRpc.mockResolvedValueOnce({
        error: { message: 'MOMENT_ENTRY_NOT_FOUND' },
      })
      await expect(deleteMomentEntry('m1')).rejects.toThrow(Error)

      mockRpc.mockResolvedValueOnce({
        error: { message: 'UNKNOWN' },
      })
      await expect(deleteMomentEntry('m1')).rejects.toThrow(Error)
    })
  })
})
