import { DatePicker } from '@/components/ui/date-picker'
import { renderWithProviders } from '@/test-utils/render-with-providers'
import { act, screen } from '@testing-library/react-native'
import mockReact from 'react'
import { View as MockView } from 'react-native'

jest.mock('react-native-date-picker', () => {
  return function MockDatePicker(props: Record<string, unknown>) {
    return mockReact.createElement(MockView, {
      testID: 'rn-date-picker',
      ...props,
    })
  }
})

const CURRENT_DATE = new Date(2026, 4, 7, 15, 30, 0)
const DATE_PICKER_TEST_ID = 'rn-date-picker'

function getDatePickerProps() {
  return screen.getByTestId(DATE_PICKER_TEST_ID).props
}

describe('DatePicker', () => {
  beforeEach(() => {
    jest.useFakeTimers()
    jest.setSystemTime(CURRENT_DATE)
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it('uses the current date when the value is empty', async () => {
    await renderWithProviders(<DatePicker value="" onChangeDate={jest.fn()} />)

    expect(getDatePickerProps().date).toEqual(CURRENT_DATE)
  })

  it('uses the current date when the value is invalid', async () => {
    await renderWithProviders(
      <DatePicker value="invalid-date" onChangeDate={jest.fn()} />,
    )

    expect(getDatePickerProps().date).toEqual(CURRENT_DATE)
  })

  it('uses the local date parsed from a YYYY-MM-DD value', async () => {
    await renderWithProviders(
      <DatePicker value="2026-03-09" onChangeDate={jest.fn()} />,
    )

    expect(getDatePickerProps().date).toEqual(new Date(2026, 2, 9))
  })

  it('reports date changes formatted as YYYY-MM-DD', async () => {
    const onChangeDate = jest.fn()
    await renderWithProviders(
      <DatePicker value="2026-03-09" onChangeDate={onChangeDate} />,
    )

    act(() => {
      getDatePickerProps().onDateChange(new Date(2026, 0, 5))
    })

    expect(onChangeDate).toHaveBeenCalledWith('2026-01-05')
  })
})
