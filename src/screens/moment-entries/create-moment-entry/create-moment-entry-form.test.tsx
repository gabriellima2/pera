import { EMOTION_LABELS, EMOTION_TYPE_ENUM } from '@/constants/emotions'
import {
  OTHER_SITUATION_LABEL,
  OTHER_SITUATION_VALUE,
} from '@/constants/other-situation'
import { momentEntriesQueryKeys } from '@/lib/react-query/data/moment-entries'
import { createMomentEntry } from '@/lib/supabase/data/moment-entries'
import { CreateMomentEntryForm } from '@/screens/moment-entries/create-moment-entry/create-moment-entry-form'
import {
  createTestQueryClient,
  renderWithProviders,
} from '@/test-utils/render-with-providers'
import { screen, userEvent, waitFor } from '@testing-library/react-native'
import { useRouter } from 'expo-router'
import { toast } from 'sonner-native'

jest.mock('@/lib/supabase/data/moment-entries', () => ({
  createMomentEntry: jest.fn(),
}))

const mockCreateMomentEntry = createMomentEntry as jest.Mock
const mockUseRouter = useRouter as jest.Mock

const ERROR_MESSAGE = 'Falha ao salvar'
const DATE_PICKER_TEST_ID = 'rn-date-picker'
const DESCRIPTION_PLACEHOLDER = 'Descreva a situação'
const DESCRIPTION_INPUT_VALUE = 'Reunião tensa'
const OTHER_DESCRIPTION_INPUT_VALUE = '  Passeio no parque  '
const NOTES_INPUT_VALUE = '  Muito bom  '

const WORK_SITUATION_OPTION = { value: 'sit-1', label: 'Trabalho' }

const SITUATION_OPTIONS = [
  WORK_SITUATION_OPTION,
  { value: OTHER_SITUATION_VALUE, label: OTHER_SITUATION_LABEL },
]

function getDescriptionInput() {
  return screen.getByPlaceholderText(DESCRIPTION_PLACEHOLDER)
}

function queryDescriptionInput() {
  return screen.queryByPlaceholderText(DESCRIPTION_PLACEHOLDER)
}

function getSubmitButton() {
  return screen.getByText('Salvar')
}

function getSituationOption(label: string) {
  return screen.getByText(label)
}

describe('CreateMomentEntryForm', () => {
  let mockPush: jest.Mock

  beforeEach(() => {
    mockPush = jest.fn()
    mockUseRouter.mockReturnValue({
      push: mockPush,
      replace: jest.fn(),
      back: jest.fn(),
    })
  })

  it('toggles conditional situationDescription and DatePicker fields and clears description on situation change', async () => {
    await renderWithProviders(
      <CreateMomentEntryForm situationOptions={SITUATION_OPTIONS} />,
    )

    expect(queryDescriptionInput()).toBeNull()
    expect(screen.queryByTestId(DATE_PICKER_TEST_ID)).toBeNull()

    // Select "Outro" -> shows description input
    await userEvent.press(getSituationOption(OTHER_SITUATION_LABEL))
    const descriptionInput = getDescriptionInput()
    await userEvent.type(descriptionInput, DESCRIPTION_INPUT_VALUE)
    expect(descriptionInput.props.value).toBe(DESCRIPTION_INPUT_VALUE)

    // Switch to "Trabalho" -> hides description and clears value via listener
    await userEvent.press(getSituationOption(WORK_SITUATION_OPTION.label))
    expect(queryDescriptionInput()).toBeNull()

    await userEvent.press(getSituationOption(OTHER_SITUATION_LABEL))
    expect(getDescriptionInput().props.value).toBe('')

    // Select rememberDate = Sim -> shows DatePicker
    await userEvent.press(screen.getByText('Sim'))
    expect(screen.getByTestId(DATE_PICKER_TEST_ID)).toBeTruthy()
  })

  it('blocks submission when required fields or conditional situationDescription are missing', async () => {
    await renderWithProviders(
      <CreateMomentEntryForm situationOptions={SITUATION_OPTIONS} />,
    )

    await userEvent.press(
      screen.getByText(EMOTION_LABELS[EMOTION_TYPE_ENUM.HAPPY]),
    )
    await userEvent.press(getSituationOption(OTHER_SITUATION_LABEL))
    await userEvent.press(getSubmitButton())

    await waitFor(() => {
      expect(mockCreateMomentEntry).not.toHaveBeenCalled()
    })
  })

  it('submits valid form with "other" situation, invalidates queries, and navigates', async () => {
    mockCreateMomentEntry.mockResolvedValueOnce(undefined)
    const queryClient = createTestQueryClient()
    const invalidateSpy = jest.spyOn(queryClient, 'invalidateQueries')

    await renderWithProviders(
      <CreateMomentEntryForm situationOptions={SITUATION_OPTIONS} />,
      { queryClient },
    )

    await userEvent.press(
      screen.getByText(EMOTION_LABELS[EMOTION_TYPE_ENUM.HAPPY]),
    )
    await userEvent.press(getSituationOption(OTHER_SITUATION_LABEL))
    await userEvent.type(getDescriptionInput(), OTHER_DESCRIPTION_INPUT_VALUE)
    await userEvent.type(
      screen.getByPlaceholderText('Digite suas anotações'),
      NOTES_INPUT_VALUE,
    )
    await userEvent.press(getSubmitButton())

    await waitFor(() => {
      expect(mockCreateMomentEntry).toHaveBeenCalledWith(
        expect.objectContaining({
          emotion: EMOTION_TYPE_ENUM.HAPPY,
          situationId: OTHER_SITUATION_VALUE,
          situationDescription: OTHER_DESCRIPTION_INPUT_VALUE,
          rememberDate: false,
          notes: NOTES_INPUT_VALUE,
        }),
        expect.any(Object),
      )
    })

    expect(toast.success).toHaveBeenCalled()
    expect(invalidateSpy).toHaveBeenCalledTimes(1)
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: momentEntriesQueryKeys.ALL,
    })
    expect(mockPush).toHaveBeenCalled()
  })

  it('shows an error toast and does not navigate when creation fails', async () => {
    mockCreateMomentEntry.mockRejectedValueOnce(new Error(ERROR_MESSAGE))

    await renderWithProviders(
      <CreateMomentEntryForm situationOptions={SITUATION_OPTIONS} />,
    )

    await userEvent.press(
      screen.getByText(EMOTION_LABELS[EMOTION_TYPE_ENUM.HAPPY]),
    )
    await userEvent.press(getSituationOption(WORK_SITUATION_OPTION.label))
    await userEvent.press(getSubmitButton())

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(ERROR_MESSAGE)
    })
    expect(mockPush).not.toHaveBeenCalled()
  })
})
