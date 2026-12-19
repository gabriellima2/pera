import {
  dailyEntriesQueryKeys,
  invalidateDailyEntriesAfterCreate,
  invalidateDailyEntriesAfterDelete,
  invalidateDailyEntriesAfterEdit,
} from '@/lib/react-query/data/daily-entries'
import { createTestQueryClient } from '@/test-utils/render-with-providers'

jest.mock('@/lib/supabase/client', () => ({
  supabaseClient: {},
}))

const INVALIDATE_QUERIES_METHOD = 'invalidateQueries'
const ENTRY_ID = 'entry-1'

describe('daily-entries react-query invalidation', () => {
  it('invalidates ALL, TODAY, HAS_TODAY, and PREVIEW after create', () => {
    const queryClient = createTestQueryClient()
    const spy = jest.spyOn(queryClient, INVALIDATE_QUERIES_METHOD)

    invalidateDailyEntriesAfterCreate(queryClient)

    expect(spy).toHaveBeenCalledTimes(4)
    expect(spy).toHaveBeenCalledWith({ queryKey: dailyEntriesQueryKeys.ALL })
    expect(spy).toHaveBeenCalledWith({ queryKey: dailyEntriesQueryKeys.TODAY })
    expect(spy).toHaveBeenCalledWith({
      queryKey: dailyEntriesQueryKeys.HAS_TODAY,
    })
    expect(spy).toHaveBeenCalledWith({
      queryKey: dailyEntriesQueryKeys.PREVIEW,
    })
  })

  it('invalidates ALL, TODAY, PREVIEW, and exact GET_TO_EDIT(id) after edit', () => {
    const queryClient = createTestQueryClient()
    const spy = jest.spyOn(queryClient, INVALIDATE_QUERIES_METHOD)

    invalidateDailyEntriesAfterEdit(queryClient, ENTRY_ID)

    expect(spy).toHaveBeenCalledTimes(4)
    expect(spy).toHaveBeenCalledWith({ queryKey: dailyEntriesQueryKeys.ALL })
    expect(spy).toHaveBeenCalledWith({ queryKey: dailyEntriesQueryKeys.TODAY })
    expect(spy).toHaveBeenCalledWith({
      queryKey: dailyEntriesQueryKeys.PREVIEW,
    })
    expect(spy).toHaveBeenCalledWith({
      queryKey: dailyEntriesQueryKeys.GET_TO_EDIT(ENTRY_ID),
      exact: true,
    })
  })

  it('invalidates ALL, TODAY, PREVIEW, exact GET_TO_EDIT(id), and HAS_TODAY after delete', () => {
    const queryClient = createTestQueryClient()
    const spy = jest.spyOn(queryClient, INVALIDATE_QUERIES_METHOD)

    invalidateDailyEntriesAfterDelete(queryClient, ENTRY_ID)

    expect(spy).toHaveBeenCalledTimes(5)
    expect(spy).toHaveBeenCalledWith({ queryKey: dailyEntriesQueryKeys.ALL })
    expect(spy).toHaveBeenCalledWith({ queryKey: dailyEntriesQueryKeys.TODAY })
    expect(spy).toHaveBeenCalledWith({
      queryKey: dailyEntriesQueryKeys.PREVIEW,
    })
    expect(spy).toHaveBeenCalledWith({
      queryKey: dailyEntriesQueryKeys.GET_TO_EDIT(ENTRY_ID),
      exact: true,
    })
    expect(spy).toHaveBeenCalledWith({
      queryKey: dailyEntriesQueryKeys.HAS_TODAY,
    })
  })
})
