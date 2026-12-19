import { act } from '@testing-library/react-native'

/**
 * FlatList (VirtualizedList) batches cell updates with a `setTimeout`. If that
 * update runs outside an `act` scope, React logs the "not wrapped in act(...)"
 * warning. Flushing the pending timers inside `act` keeps the test clean.
 *
 * Requires fake timers (see `jest.useFakeTimers()` in the list tests).
 */
export async function flushVirtualizedListUpdates() {
  await act(async () => {
    jest.runOnlyPendingTimers()
  })
}
