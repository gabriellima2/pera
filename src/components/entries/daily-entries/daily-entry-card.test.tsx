import {
  DailyEntryCard,
  DailyEntryCardProvider,
} from '@/components/entries/daily-entries/daily-entry-card'
import { EMOTION_TYPE_ENUM } from '@/constants/emotions'
import { renderWithProviders } from '@/test-utils/render-with-providers'
import { screen, userEvent } from '@testing-library/react-native'

jest.mock('@/lib/supabase/data/daily-entries', () => ({
  deleteDailyEntry: jest.fn(),
}))

const ENTRY_DATE = '2026-01-05'
const FORMATTED_DATE = '05/01/2026'
const LONG_DATE = 'segunda-feira, 05 de janeiro de 2026'
const NOTES = 'Dia produtivo'

const DAILY_ENTRY = {
  id: 'entry-1',
  date: ENTRY_DATE,
  emotion: EMOTION_TYPE_ENUM.HAPPY,
  notes: NOTES,
}

describe('DailyEntryCard', () => {
  it('renders the formatted date and notes preview', async () => {
    await renderWithProviders(
      <DailyEntryCardProvider>
        <DailyEntryCard dailyEntry={DAILY_ENTRY} />
      </DailyEntryCardProvider>,
    )

    expect(screen.getByText(FORMATTED_DATE)).toBeTruthy()
    expect(screen.getByText(NOTES)).toBeTruthy()
  })

  it('opens the detail sheet when the card is pressed', async () => {
    await renderWithProviders(
      <DailyEntryCardProvider>
        <DailyEntryCard dailyEntry={DAILY_ENTRY} />
      </DailyEntryCardProvider>,
    )

    await userEvent.press(screen.getByText(NOTES))

    expect(await screen.findByText(LONG_DATE)).toBeTruthy()
    expect(screen.getByText('Anotações')).toBeTruthy()
  })

  it('shows the notes fallback when there are no notes', async () => {
    await renderWithProviders(
      <DailyEntryCardProvider>
        <DailyEntryCard dailyEntry={{ ...DAILY_ENTRY, notes: null }} />
      </DailyEntryCardProvider>,
    )

    expect(screen.getByText('Registro sem anotações')).toBeTruthy()
  })
})
