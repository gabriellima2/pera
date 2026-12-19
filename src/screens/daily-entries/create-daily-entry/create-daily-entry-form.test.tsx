import { EMOTION_LABELS, EMOTION_TYPE_ENUM } from '@/constants/emotions'
import { dailyEntriesQueryKeys } from '@/lib/react-query/data/daily-entries'
import { createDailyEntry } from '@/lib/supabase/data/daily-entries'
import { CreateDailyEntryForm } from '@/screens/daily-entries/create-daily-entry/create-daily-entry-form'
import {
  createTestQueryClient,
  renderWithProviders,
} from '@/test-utils/render-with-providers'
import { screen, userEvent, waitFor } from '@testing-library/react-native'
import { useRouter } from 'expo-router'
import { toast } from 'sonner-native'

jest.mock('@/lib/supabase/data/daily-entries', () => ({
  createDailyEntry: jest.fn(),
}))

const mockCreateDailyEntry = createDailyEntry as jest.Mock
const mockUseRouter = useRouter as jest.Mock

const INVALID_EMOTION = 'invalid'
const NOTES_INPUT_VALUE = '  Dia produtivo  '
const ERROR_MESSAGE = 'Falha ao salvar'

function getSubmitButton() {
  return screen.getByText('Salvar')
}

describe('CreateDailyEntryForm', () => {
  let mockPush: jest.Mock

  beforeEach(() => {
    mockPush = jest.fn()
    mockUseRouter.mockReturnValue({
      push: mockPush,
      replace: jest.fn(),
      back: jest.fn(),
    })
  })

  it('blocks submission when emotion is empty/invalid', async () => {
    await renderWithProviders(
      <CreateDailyEntryForm emotion={INVALID_EMOTION} />,
    )

    await userEvent.press(getSubmitButton())

    await waitFor(() => {
      expect(mockCreateDailyEntry).not.toHaveBeenCalled()
    })
    expect(mockPush).not.toHaveBeenCalled()
  })

  it('submits valid form, invalidates daily-entries queries, shows toast, and navigates', async () => {
    mockCreateDailyEntry.mockResolvedValueOnce(undefined)
    const queryClient = createTestQueryClient()
    const invalidateSpy = jest.spyOn(queryClient, 'invalidateQueries')

    await renderWithProviders(
      <CreateDailyEntryForm emotion={EMOTION_TYPE_ENUM.HAPPY} />,
      { queryClient },
    )

    await userEvent.type(
      screen.getByPlaceholderText('Digite suas anotações'),
      NOTES_INPUT_VALUE,
    )
    await userEvent.press(getSubmitButton())

    await waitFor(() => {
      expect(mockCreateDailyEntry).toHaveBeenCalledWith(
        {
          emotion: EMOTION_TYPE_ENUM.HAPPY,
          notes: NOTES_INPUT_VALUE,
        },
        expect.any(Object),
      )
    })

    expect(toast.success).toHaveBeenCalled()
    expect(invalidateSpy).toHaveBeenCalledTimes(4)
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: dailyEntriesQueryKeys.ALL,
    })
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: dailyEntriesQueryKeys.TODAY,
    })
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: dailyEntriesQueryKeys.HAS_TODAY,
    })
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: dailyEntriesQueryKeys.PREVIEW,
    })
    expect(mockPush).toHaveBeenCalled()
  })

  it('allows selecting an emotion and submits with empty notes', async () => {
    mockCreateDailyEntry.mockResolvedValueOnce(undefined)

    await renderWithProviders(<CreateDailyEntryForm emotion="" />)

    await userEvent.press(
      screen.getByText(EMOTION_LABELS[EMOTION_TYPE_ENUM.CALM]),
    )
    await userEvent.press(getSubmitButton())

    await waitFor(() => {
      expect(mockCreateDailyEntry).toHaveBeenCalledWith(
        {
          emotion: EMOTION_TYPE_ENUM.CALM,
          notes: '',
        },
        expect.any(Object),
      )
    })

    expect(toast.success).toHaveBeenCalled()
    expect(mockPush).toHaveBeenCalled()
  })

  it('shows an error toast and does not navigate when creation fails', async () => {
    mockCreateDailyEntry.mockRejectedValueOnce(new Error(ERROR_MESSAGE))

    await renderWithProviders(
      <CreateDailyEntryForm emotion={EMOTION_TYPE_ENUM.HAPPY} />,
    )

    await userEvent.press(getSubmitButton())

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(ERROR_MESSAGE)
    })
    expect(mockPush).not.toHaveBeenCalled()
  })
})
