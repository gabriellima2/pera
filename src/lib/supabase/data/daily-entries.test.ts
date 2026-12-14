import { RecordFetchError } from '@/errors/record-fetch-error'
import { RecordsFetchError } from '@/errors/records-fetch-error'
import { RequiredIdError } from '@/errors/required-id-error'
import { supabaseClient } from '@/lib/supabase/client'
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
  const methods = ['select', 'update', 'order', 'is', 'limit', 'eq']
  for (const method of methods) {
    chain[method] = jest.fn(() => chain)
  }
  chain.single = jest.fn().mockResolvedValue(resolvedValue)
  // Allow awaiting the chain directly when `.single()` is not called
  Object.assign(chain, {
    then: (onFulfilled: (v: unknown) => unknown) =>
      Promise.resolve(resolvedValue).then(onFulfilled),
  })
  return chain
}

describe('daily-entries data layer', () => {
  describe('fetchTodayDailyEntry & fetchHasTodayDailyEntry', () => {
    it('returns the first entry or null when empty or data is null', async () => {
      mockRpc.mockResolvedValueOnce({
        data: [{ id: '1', emotion: 'happy' }],
        error: null,
      })
      await expect(fetchTodayDailyEntry()).resolves.toEqual({
        id: '1',
        emotion: 'happy',
      })

      mockRpc.mockResolvedValueOnce({
        data: [{ id: '1', emotion: 'happy' }],
        error: null,
      })
      await expect(fetchHasTodayDailyEntry()).resolves.toBe(true)

      mockRpc.mockResolvedValueOnce({ data: [], error: null })
      await expect(fetchHasTodayDailyEntry()).resolves.toBe(false)

      mockRpc.mockResolvedValueOnce({ data: null, error: null })
      await expect(fetchTodayDailyEntry()).resolves.toBeNull()
    })

    it('throws RecordFetchError when rpc returns an error', async () => {
      mockRpc.mockResolvedValueOnce({ data: null, error: { message: 'fail' } })
      await expect(fetchTodayDailyEntry()).rejects.toThrow(RecordFetchError)
    })
  })

  describe('fetchLastDailyEntriesPreview & fetchAllDailyEntries', () => {
    it('returns data on success (or [] when data is null) and throws RecordsFetchError on error', async () => {
      const rows = [
        { id: '1', date: '2026-12-14', emotion: 'calm', notes: null },
      ]
      mockFrom.mockReturnValueOnce(
        createQueryChain({ data: rows, error: null }),
      )
      await expect(fetchLastDailyEntriesPreview()).resolves.toEqual(rows)

      mockFrom.mockReturnValueOnce(
        createQueryChain({ data: null, error: null }),
      )
      await expect(fetchLastDailyEntriesPreview()).resolves.toEqual([])

      mockFrom.mockReturnValueOnce(
        createQueryChain({ data: null, error: { message: 'db error' } }),
      )
      await expect(fetchLastDailyEntriesPreview()).rejects.toThrow(
        RecordsFetchError,
      )

      mockFrom.mockReturnValueOnce(
        createQueryChain({ data: rows, error: null }),
      )
      await expect(fetchAllDailyEntries()).resolves.toEqual(rows)

      mockFrom.mockReturnValueOnce(
        createQueryChain({ data: null, error: null }),
      )
      await expect(fetchAllDailyEntries()).resolves.toEqual([])

      mockFrom.mockReturnValueOnce(
        createQueryChain({ data: null, error: { message: 'db error' } }),
      )
      await expect(fetchAllDailyEntries()).rejects.toThrow(RecordsFetchError)
    })
  })

  describe('fetchDailyEntryToEdit', () => {
    it('throws RequiredIdError when id is empty', async () => {
      await expect(fetchDailyEntryToEdit('')).rejects.toThrow(RequiredIdError)
      expect(mockFrom).not.toHaveBeenCalled()
    })

    it('returns entry on success and throws RecordFetchError on error', async () => {
      const entry = { id: 'd1', emotion: 'happy', notes: 'good' }
      mockFrom.mockReturnValueOnce(
        createQueryChain({ data: entry, error: null }),
      )
      await expect(fetchDailyEntryToEdit('d1')).resolves.toEqual(entry)

      mockFrom.mockReturnValueOnce(
        createQueryChain({ data: null, error: { message: 'not found' } }),
      )
      await expect(fetchDailyEntryToEdit('d1')).rejects.toThrow(
        RecordFetchError,
      )
    })
  })

  describe('createDailyEntry', () => {
    it('calls create_daily_entry rpc with nullable notes', async () => {
      mockRpc.mockResolvedValueOnce({ error: null })
      await createDailyEntry({ emotion: 'happy', notes: undefined })
      expect(mockRpc).toHaveBeenCalledWith('create_daily_entry', {
        p_emotion: 'happy',
        p_notes: null,
      })
    })

    it('throws an error when rpc returns ALREADY_EXISTS or unknown errors', async () => {
      mockRpc.mockResolvedValueOnce({ error: { message: 'ALREADY_EXISTS' } })
      await expect(
        createDailyEntry({ emotion: 'happy', notes: '' }),
      ).rejects.toThrow(Error)

      mockRpc.mockResolvedValueOnce({ error: { message: 'SOMETHING_ELSE' } })
      await expect(
        createDailyEntry({ emotion: 'happy', notes: '' }),
      ).rejects.toThrow(Error)
    })
  })

  describe('updateDailyEntry', () => {
    it('throws RequiredIdError when id is empty', async () => {
      await expect(
        updateDailyEntry({ id: '', emotion: 'happy', notes: '' }),
      ).rejects.toThrow(RequiredIdError)
    })

    it('updates entry with notes or converts empty notes to null', async () => {
      const chain1 = createQueryChain({ error: null })
      mockFrom.mockReturnValueOnce(chain1)

      await updateDailyEntry({ id: 'd1', emotion: 'calm', notes: '' })
      expect(chain1.update).toHaveBeenCalledWith({
        emotion: 'calm',
        notes: null,
      })
      expect(chain1.eq).toHaveBeenCalledWith('id', 'd1')

      const chain2 = createQueryChain({ error: null })
      mockFrom.mockReturnValueOnce(chain2)

      await updateDailyEntry({ id: 'd1', emotion: 'happy', notes: 'Ótimo dia' })
      expect(chain2.update).toHaveBeenCalledWith({
        emotion: 'happy',
        notes: 'Ótimo dia',
      })
    })

    it('throws an error when update fails', async () => {
      mockFrom.mockReturnValueOnce(
        createQueryChain({ error: { message: 'UNKNOWN' } }),
      )

      await expect(
        updateDailyEntry({ id: 'd1', emotion: 'calm', notes: undefined }),
      ).rejects.toThrow(Error)
    })
  })

  describe('deleteDailyEntry', () => {
    it('throws RequiredIdError when id is empty', async () => {
      await expect(deleteDailyEntry('')).rejects.toThrow(RequiredIdError)
    })

    it('calls delete_daily_entry rpc on success', async () => {
      mockRpc.mockResolvedValueOnce({ error: null })
      await expect(deleteDailyEntry('d1')).resolves.toBeUndefined()
      expect(mockRpc).toHaveBeenCalledWith('delete_daily_entry', {
        p_daily_entry_id: 'd1',
      })
    })

    it('throws an error when rpc returns DAILY_ENTRY_NOT_FOUND or unknown errors', async () => {
      mockRpc.mockResolvedValueOnce({
        error: { message: 'DAILY_ENTRY_NOT_FOUND' },
      })
      await expect(deleteDailyEntry('d1')).rejects.toThrow(Error)

      mockRpc.mockResolvedValueOnce({ error: { message: 'UNKNOWN' } })
      await expect(deleteDailyEntry('d1')).rejects.toThrow(Error)
    })
  })
})
