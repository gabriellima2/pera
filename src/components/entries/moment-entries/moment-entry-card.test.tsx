import {
  MomentEntryCard,
  MomentEntryCardProvider,
} from '@/components/entries/moment-entries/moment-entry-card'
import { EMOTION_TYPE_ENUM } from '@/constants/emotions'
import { renderWithProviders } from '@/test-utils/render-with-providers'
import { screen, userEvent } from '@testing-library/react-native'

jest.mock('@/lib/supabase/data/moment-entries', () => ({
  deleteMomentEntry: jest.fn(),
}))

const LONG_DATE = 'segunda-feira, 05 de janeiro de 2026'
const NOTES = 'Passeio no parque'
const SITUATION_LABEL = 'Trabalho'
const FREE_TEXT_SITUATION = 'Fila do banco'

const MOMENT_ENTRY = {
  id: 'moment-1',
  date: '2026-01-05',
  emotion: EMOTION_TYPE_ENUM.HAPPY,
  notes: NOTES,
  situation_description: null,
  situations: { label: SITUATION_LABEL },
}

describe('MomentEntryCard', () => {
  it('renders the predefined situation label and notes preview', async () => {
    await renderWithProviders(
      <MomentEntryCardProvider>
        <MomentEntryCard momentEntry={MOMENT_ENTRY} />
      </MomentEntryCardProvider>,
    )

    expect(screen.getByText(SITUATION_LABEL)).toBeTruthy()
    expect(screen.getByText(NOTES)).toBeTruthy()
  })

  it('falls back to the free-text situation description', async () => {
    await renderWithProviders(
      <MomentEntryCardProvider>
        <MomentEntryCard
          momentEntry={{
            ...MOMENT_ENTRY,
            situations: null,
            situation_description: FREE_TEXT_SITUATION,
          }}
        />
      </MomentEntryCardProvider>,
    )

    expect(screen.getByText(FREE_TEXT_SITUATION)).toBeTruthy()
  })

  it('does not render a situation when there is none', async () => {
    await renderWithProviders(
      <MomentEntryCardProvider>
        <MomentEntryCard
          momentEntry={{
            ...MOMENT_ENTRY,
            situations: null,
            situation_description: null,
          }}
        />
      </MomentEntryCardProvider>,
    )

    expect(screen.queryByText(SITUATION_LABEL)).toBeNull()
    expect(screen.getByText(NOTES)).toBeTruthy()
  })

  it('opens the detail sheet with the situation fallback', async () => {
    await renderWithProviders(
      <MomentEntryCardProvider>
        <MomentEntryCard
          momentEntry={{
            ...MOMENT_ENTRY,
            situations: null,
            situation_description: null,
          }}
        />
      </MomentEntryCardProvider>,
    )

    await userEvent.press(screen.getByText(NOTES))

    expect(await screen.findByText('Registro sem situação')).toBeTruthy()
    expect(screen.getByText(LONG_DATE)).toBeTruthy()
  })
})
