import {
  OTHER_SITUATION_LABEL,
  OTHER_SITUATION_VALUE,
} from '@/constants/other-situation'
import { useSituationSelectOptions } from '@/hooks/data/situation-select-options'
import { fetchActiveSituationOptions } from '@/lib/supabase/data/situations'
import { createTestQueryClient } from '@/test-utils/render-with-providers'
import { QueryClientProvider } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react-native'
import type { PropsWithChildren } from 'react'

jest.mock('@/lib/supabase/data/situations', () => ({
  fetchActiveSituationOptions: jest.fn(),
}))

const mockFetchActiveSituationOptions = fetchActiveSituationOptions as jest.Mock

const WORK_SITUATION = { id: 'sit-1', code: 'work', label: 'Trabalho' }
const FAMILY_SITUATION = { id: 'sit-2', code: 'family', label: 'Família' }

function createWrapper() {
  const queryClient = createTestQueryClient()
  return function Wrapper({ children }: PropsWithChildren) {
    return (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    )
  }
}

describe('useSituationSelectOptions', () => {
  it('starts pending and appends "Outro" option when backend returns options', async () => {
    mockFetchActiveSituationOptions.mockResolvedValueOnce([
      WORK_SITUATION,
      FAMILY_SITUATION,
    ])

    const { result } = await renderHook(() => useSituationSelectOptions(), {
      wrapper: createWrapper(),
    })

    await waitFor(() => {
      expect(result.current.isPending).toBe(false)
    })

    expect(result.current.isError).toBe(false)
    expect(result.current.data).toEqual([
      { value: WORK_SITUATION.id, label: WORK_SITUATION.label },
      { value: FAMILY_SITUATION.id, label: FAMILY_SITUATION.label },
      { value: OTHER_SITUATION_VALUE, label: OTHER_SITUATION_LABEL },
    ])
  })

  it('returns empty array without appending "Outro" when backend returns no options', async () => {
    mockFetchActiveSituationOptions.mockResolvedValueOnce([])

    const { result } = await renderHook(() => useSituationSelectOptions(), {
      wrapper: createWrapper(),
    })

    await waitFor(() => {
      expect(result.current.isPending).toBe(false)
    })

    expect(result.current.data).toEqual([])
  })

  it('exposes isError when fetching situations fails', async () => {
    mockFetchActiveSituationOptions.mockRejectedValueOnce(
      new Error('Fetch failed'),
    )

    const { result } = await renderHook(() => useSituationSelectOptions(), {
      wrapper: createWrapper(),
    })

    await waitFor(() => {
      expect(result.current.isError).toBe(true)
    })

    expect(result.current.data).toEqual([])
  })
})
