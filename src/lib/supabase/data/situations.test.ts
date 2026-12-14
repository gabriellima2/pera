import { RecordsFetchError } from '@/errors/records-fetch-error'
import { supabaseClient } from '@/lib/supabase/client'
import { fetchActiveSituationOptions } from '@/lib/supabase/data/situations'

jest.mock('@/lib/supabase/client', () => ({
  supabaseClient: {
    from: jest.fn(),
  },
}))

const mockFrom = supabaseClient.from as jest.Mock

function createQueryChain(resolvedValue: unknown) {
  const chain: Record<string, jest.Mock> = {}
  const methods = ['select', 'eq', 'order']
  for (const method of methods) {
    chain[method] = jest.fn(() => chain)
  }
  Object.assign(chain, {
    then: (onFulfilled: (v: unknown) => unknown) =>
      Promise.resolve(resolvedValue).then(onFulfilled),
  })
  return chain
}

describe('situations data layer', () => {
  it('returns active situation options on success (or [] when data is null)', async () => {
    const options = [{ id: 's1', code: 'work', label: 'Trabalho' }]
    mockFrom.mockReturnValueOnce(
      createQueryChain({ data: options, error: null }),
    )

    await expect(fetchActiveSituationOptions()).resolves.toEqual(options)

    mockFrom.mockReturnValueOnce(createQueryChain({ data: null, error: null }))
    await expect(fetchActiveSituationOptions()).resolves.toEqual([])
  })

  it('throws RecordsFetchError on query error', async () => {
    mockFrom.mockReturnValueOnce(
      createQueryChain({ data: null, error: { message: 'fail' } }),
    )

    await expect(fetchActiveSituationOptions()).rejects.toThrow(
      RecordsFetchError,
    )
  })
})
