import {
  invalidateMomentEntriesAfterCreate,
  invalidateMomentEntriesAfterDelete,
  invalidateMomentEntriesAfterEdit,
  momentEntriesQueryKeys,
} from '@/lib/react-query/data/moment-entries'
import { createTestQueryClient } from '@/test-utils/render-with-providers'

jest.mock('@/lib/supabase/client', () => ({
  supabaseClient: {},
}))

const INVALIDATE_QUERIES_METHOD = 'invalidateQueries'
const ENTRY_ID = 'moment-1'

describe('moment-entries react-query invalidation', () => {
  it('invalidates ALL after create', () => {
    const queryClient = createTestQueryClient()
    const spy = jest.spyOn(queryClient, INVALIDATE_QUERIES_METHOD)

    invalidateMomentEntriesAfterCreate(queryClient)

    expect(spy).toHaveBeenCalledTimes(1)
    expect(spy).toHaveBeenCalledWith({ queryKey: momentEntriesQueryKeys.ALL })
  })

  it('invalidates ALL and exact GET_TO_EDIT(id) after edit', () => {
    const queryClient = createTestQueryClient()
    const spy = jest.spyOn(queryClient, INVALIDATE_QUERIES_METHOD)

    invalidateMomentEntriesAfterEdit(queryClient, ENTRY_ID)

    expect(spy).toHaveBeenCalledTimes(2)
    expect(spy).toHaveBeenCalledWith({ queryKey: momentEntriesQueryKeys.ALL })
    expect(spy).toHaveBeenCalledWith({
      queryKey: momentEntriesQueryKeys.GET_TO_EDIT(ENTRY_ID),
      exact: true,
    })
  })

  it('invalidates ALL and exact GET_TO_EDIT(id) after delete', () => {
    const queryClient = createTestQueryClient()
    const spy = jest.spyOn(queryClient, INVALIDATE_QUERIES_METHOD)

    invalidateMomentEntriesAfterDelete(queryClient, ENTRY_ID)

    expect(spy).toHaveBeenCalledTimes(2)
    expect(spy).toHaveBeenCalledWith({ queryKey: momentEntriesQueryKeys.ALL })
    expect(spy).toHaveBeenCalledWith({
      queryKey: momentEntriesQueryKeys.GET_TO_EDIT(ENTRY_ID),
      exact: true,
    })
  })
})
