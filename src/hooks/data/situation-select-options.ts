import type { SelectOption } from '@/@types/options'
import {
  OTHER_SITUATION_LABEL,
  OTHER_SITUATION_VALUE,
} from '@/constants/other-situation'
import { situationOptionsQueryOptions } from '@/lib/react-query/data/situations'
import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'

export function useSituationSelectOptions() {
  const query = useQuery(situationOptionsQueryOptions())

  const selectOptions = useMemo((): SelectOption[] => {
    if (!query.data?.length) return []

    return [
      ...query.data.map((situation) => ({
        value: situation.id,
        label: situation.label,
      })),
      { value: OTHER_SITUATION_VALUE, label: OTHER_SITUATION_LABEL },
    ]
  }, [query.data])

  return useMemo(
    () => ({
      data: selectOptions,
      isError: query.isError,
      isPending: query.isPending,
    }),
    [selectOptions, query.isError, query.isPending],
  )
}
