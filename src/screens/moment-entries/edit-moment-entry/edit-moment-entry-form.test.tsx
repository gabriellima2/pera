import { EMOTION_LABELS, EMOTION_TYPE_ENUM } from '@/constants/emotions'
import {
  OTHER_SITUATION_LABEL,
  OTHER_SITUATION_VALUE,
} from '@/constants/other-situation'
import { momentEntriesQueryKeys } from '@/lib/react-query/data/moment-entries'
import { editMomentEntry } from '@/lib/supabase/data/moment-entries'
import { EditMomentEntryForm } from '@/screens/moment-entries/edit-moment-entry/edit-moment-entry-form'
import {
  createTestQueryClient,
  renderWithProviders,
} from '@/test-utils/render-with-providers'
import { getCurrentDateString } from '@/utils/date'
import { screen, userEvent, waitFor } from '@testing-library/react-native'
import { useRouter } from 'expo-router'
import { toast } from 'sonner-native'

jest.mock('@/lib/supabase/data/moment-entries', () => ({
  editMomentEntry: jest.fn(),
}))

const mockEditMomentEntry = editMomentEntry as jest.Mock
const mockUseRouter = useRouter as jest.Mock

const SITUATION_ID = 'sit-1'
const SITUATION_LABEL = 'Trabalho'
const FREE_TEXT_SITUATION = 'Fila do banco'
const ENTRY_DATE = '2026-01-05'
const ORIGINAL_NOTES = 'Notas originais'
const ERROR_MESSAGE = 'Falha ao editar'
const DATE_PICKER_TEST_ID = 'rn-date-picker'
const DESCRIPTION_PLACEHOLDER = 'Descreva a situação'

const SITUATION_OPTIONS = [
  { value: SITUATION_ID, label: SITUATION_LABEL },
  { value: OTHER_SITUATION_VALUE, label: OTHER_SITUATION_LABEL },
]

const PREDEFINED_SITUATION_ENTRY = {
  id: 'moment-1',
  emotion: EMOTION_TYPE_ENUM.HAPPY,
  notes: ORIGINAL_NOTES,
  date: null,
  situation_description: null,
  situations: { id: SITUATION_ID, label: SITUATION_LABEL, code: 'work' },
}

const OTHER_SITUATION_ENTRY = {
  id: 'moment-2',
  emotion: EMOTION_TYPE_ENUM.ANXIOUS,
  notes: null,
  date: ENTRY_DATE,
  situation_description: FREE_TEXT_SITUATION,
  situations: null,
}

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

function getDatePicker() {
  return screen.getByTestId(DATE_PICKER_TEST_ID)
}

describe('EditMomentEntryForm', () => {
  let mockPush: jest.Mock

  beforeEach(() => {
    mockPush = jest.fn()
    mockUseRouter.mockReturnValue({
      push: mockPush,
      replace: jest.fn(),
      back: jest.fn(),
    })
  })

  it('prefills a predefined situation and hides the description and date fields', async () => {
    await renderWithProviders(
      <EditMomentEntryForm
        momentEntry={PREDEFINED_SITUATION_ENTRY}
        situationOptions={SITUATION_OPTIONS}
      />,
    )

    expect(
      screen.getByRole('button', {
        name: SITUATION_LABEL,
        selected: true,
      }),
    ).toBeTruthy()
    expect(
      screen.getByRole('button', {
        name: EMOTION_LABELS[EMOTION_TYPE_ENUM.HAPPY],
        selected: true,
      }),
    ).toBeTruthy()
    expect(queryDescriptionInput()).toBeNull()
    expect(screen.queryByTestId(DATE_PICKER_TEST_ID)).toBeNull()
    expect(
      screen.getByPlaceholderText('Digite suas anotações').props.value,
    ).toBe(ORIGINAL_NOTES)
  })

  it('prefills a free-text situation and shows the saved date', async () => {
    await renderWithProviders(
      <EditMomentEntryForm
        momentEntry={OTHER_SITUATION_ENTRY}
        situationOptions={SITUATION_OPTIONS}
      />,
    )

    expect(getDescriptionInput()?.props.value).toBe(FREE_TEXT_SITUATION)
    expect(
      screen.getByRole('button', {
        name: EMOTION_LABELS[EMOTION_TYPE_ENUM.ANXIOUS],
        selected: true,
      }),
    ).toBeTruthy()
    expect(getDatePicker()).toBeTruthy()
  })

  it('shows the description field and clears it when switching to "Outro"', async () => {
    await renderWithProviders(
      <EditMomentEntryForm
        momentEntry={PREDEFINED_SITUATION_ENTRY}
        situationOptions={SITUATION_OPTIONS}
      />,
    )

    expect(queryDescriptionInput()).toBeNull()

    await userEvent.press(getSituationOption(OTHER_SITUATION_LABEL))

    expect(getDescriptionInput()?.props.value).toBe('')
  })

  it('blocks submission when "Outro" has no description', async () => {
    await renderWithProviders(
      <EditMomentEntryForm
        momentEntry={PREDEFINED_SITUATION_ENTRY}
        situationOptions={SITUATION_OPTIONS}
      />,
    )

    await userEvent.press(getSituationOption(OTHER_SITUATION_LABEL))
    await userEvent.press(getSubmitButton())

    await waitFor(() => {
      expect(mockEditMomentEntry).not.toHaveBeenCalled()
    })
    expect(mockPush).not.toHaveBeenCalled()
  })

  it('updates a predefined-situation entry and invalidates queries', async () => {
    mockEditMomentEntry.mockResolvedValueOnce(undefined)
    const queryClient = createTestQueryClient()
    const invalidateSpy = jest.spyOn(queryClient, 'invalidateQueries')

    await renderWithProviders(
      <EditMomentEntryForm
        momentEntry={PREDEFINED_SITUATION_ENTRY}
        situationOptions={SITUATION_OPTIONS}
      />,
      { queryClient },
    )

    await userEvent.press(
      screen.getByText(EMOTION_LABELS[EMOTION_TYPE_ENUM.CALM]),
    )
    await userEvent.press(getSubmitButton())

    await waitFor(() => {
      expect(mockEditMomentEntry).toHaveBeenCalledWith(
        expect.objectContaining({
          id: PREDEFINED_SITUATION_ENTRY.id,
          emotion: EMOTION_TYPE_ENUM.CALM,
          situationId: SITUATION_ID,
          situationDescription: '',
          rememberDate: false,
          notes: ORIGINAL_NOTES,
        }),
        expect.any(Object),
      )
    })

    expect(toast.success).toHaveBeenCalled()
    expect(invalidateSpy).toHaveBeenCalledTimes(2)
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: momentEntriesQueryKeys.ALL,
    })
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: momentEntriesQueryKeys.GET_TO_EDIT(
        PREDEFINED_SITUATION_ENTRY.id,
      ),
      exact: true,
    })
    expect(mockPush).toHaveBeenCalled()
  })

  it('submits a free-text situation with the saved date', async () => {
    mockEditMomentEntry.mockResolvedValueOnce(undefined)

    await renderWithProviders(
      <EditMomentEntryForm
        momentEntry={OTHER_SITUATION_ENTRY}
        situationOptions={SITUATION_OPTIONS}
      />,
    )

    await userEvent.press(getSubmitButton())

    await waitFor(() => {
      expect(mockEditMomentEntry).toHaveBeenCalledWith(
        expect.objectContaining({
          id: OTHER_SITUATION_ENTRY.id,
          emotion: OTHER_SITUATION_ENTRY.emotion,
          situationId: OTHER_SITUATION_VALUE,
          situationDescription: FREE_TEXT_SITUATION,
          rememberDate: true,
          date: ENTRY_DATE,
        }),
        expect.any(Object),
      )
    })
  })

  it('enables rememberDate with the current date when selecting "Sim"', async () => {
    mockEditMomentEntry.mockResolvedValueOnce(undefined)

    await renderWithProviders(
      <EditMomentEntryForm
        momentEntry={PREDEFINED_SITUATION_ENTRY}
        situationOptions={SITUATION_OPTIONS}
      />,
    )

    await userEvent.press(screen.getByText('Sim'))
    expect(getDatePicker()).toBeTruthy()

    await userEvent.press(getSubmitButton())

    await waitFor(() => {
      expect(mockEditMomentEntry).toHaveBeenCalledWith(
        expect.objectContaining({
          rememberDate: true,
          date: getCurrentDateString(),
        }),
        expect.any(Object),
      )
    })
  })

  it('shows an error toast and does not navigate when updating fails', async () => {
    mockEditMomentEntry.mockRejectedValueOnce(new Error(ERROR_MESSAGE))

    await renderWithProviders(
      <EditMomentEntryForm
        momentEntry={PREDEFINED_SITUATION_ENTRY}
        situationOptions={SITUATION_OPTIONS}
      />,
    )

    await userEvent.press(getSubmitButton())

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(ERROR_MESSAGE)
    })
    expect(mockPush).not.toHaveBeenCalled()
  })
})
