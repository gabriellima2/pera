import { CreateButton } from '@/components/buttons/create-button'
import {
  MomentEntryCard,
  MomentEntryCardProvider,
  type MomentEntry,
} from '@/components/entries/moment-entries/moment-entry-card'
import {
  ScreenFlatList,
  ScreenHeader,
  ScreenTitle,
} from '@/components/private-screen/screen'
import { StateText } from '@/components/ui/state-text'
import { ListItemSkeleton, ListSkeleton } from '@/components/ui/skeleton'
import { allMomentEntriesQueryOptions } from '@/lib/react-query/data/moment-entries'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'expo-router'
import { useCallback, useMemo } from 'react'

export function MomentEntriesList() {
  const {
    data: momentEntries,
    isError: isErrorMomentEntries,
    isPending: isLoadingMomentEntries,
  } = useQuery(allMomentEntriesQueryOptions())

  const data = useMemo(
    () => (isErrorMomentEntries ? [] : (momentEntries ?? [])),
    [isErrorMomentEntries, momentEntries],
  )

  const keyExtractor = useCallback((item: MomentEntry) => item.id, [])

  const renderItem = useCallback(
    ({ item }: { item: MomentEntry }) => <MomentEntryCard momentEntry={item} />,
    [],
  )

  const renderListHeaderComponent = useCallback(
    () => (
      <ScreenHeader justifyContent="space-between">
        <ScreenTitle>Momentos</ScreenTitle>
        <Link
          href="/(private)/(tabs)/(moment-entries)/create-moment-entry"
          asChild
        >
          <CreateButton accessibilityLabel="Criar momento" />
        </Link>
      </ScreenHeader>
    ),
    [],
  )

  const renderListEmptyComponent = useCallback(
    () =>
      isLoadingMomentEntries ? (
        <ListSkeleton item={<ListItemSkeleton />} />
      ) : isErrorMomentEntries ? (
        <StateText>Erro ao buscar os registros.</StateText>
      ) : (
        <StateText>Nenhum registro encontrado.</StateText>
      ),
    [isLoadingMomentEntries, isErrorMomentEntries],
  )

  return (
    <MomentEntryCardProvider>
      <ScreenFlatList
        data={data}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        ListHeaderComponent={renderListHeaderComponent}
        ListEmptyComponent={renderListEmptyComponent}
        bottomTabSpacing
      />
    </MomentEntryCardProvider>
  )
}
