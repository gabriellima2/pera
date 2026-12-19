import type { BreathingModeConfig } from '@/@types/breathing-exercises'
import {
  BreathingExerciseProvider,
  useBreathingExercise,
} from '@/screens/breathing-exercises/do-breathing-exercise/breathing-exercise-context'
import { act, renderHook } from '@testing-library/react-native'
import * as Haptics from 'expo-haptics'
import type { PropsWithChildren } from 'react'

const COUNTDOWN_DURATION = 1000
const COUNDOWN_LENGTH = 3
const CYCLE_DURATION = 1000

const EXERCISE_STATE = {
  IDLE: 'idle',
  COUNTDOWN: 'countdown',
  PLAYING: 'playing',
  PAUSED: 'paused',
  DONE: 'done',
} as const

const mockMode: BreathingModeConfig = {
  label: 'Teste',
  cycles: 2,
  phases: [
    { label: 'Inspire', duration: CYCLE_DURATION, targetScale: 1 },
    { label: 'Expire', duration: CYCLE_DURATION, targetScale: 0.45 },
  ],
}

function advanceCountdown() {
  return act(async () => {
    jest.advanceTimersByTime(COUNTDOWN_DURATION)
  })
}

function advanceCycle() {
  return act(async () => {
    jest.advanceTimersByTime(CYCLE_DURATION)
  })
}

function createWrapper(breathingMode = mockMode) {
  return function Wrapper({ children }: PropsWithChildren) {
    return (
      <BreathingExerciseProvider breathingMode={breathingMode}>
        {children}
      </BreathingExerciseProvider>
    )
  }
}

describe('BreathingExerciseProvider', () => {
  beforeEach(() => {
    jest.useFakeTimers()
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it('starts in idle state with cycle 0 and countdown 3', async () => {
    const { result } = await renderHook(() => useBreathingExercise(), {
      wrapper: createWrapper(),
    })

    expect(result.current.exerciseState).toBe(EXERCISE_STATE.IDLE)
    expect(result.current.cycle).toBe(0)
    expect(result.current.countdown).toBe(3)
    expect(result.current.currentPhase).toEqual(mockMode.phases[0])
  })

  it('runs countdown -> playing -> phase/cycle progression -> done, and restarts on toggle', async () => {
    const { result } = await renderHook(() => useBreathingExercise(), {
      wrapper: createWrapper(),
    })

    // idle -> countdown
    await act(async () => {
      result.current.toggle()
    })
    expect(result.current.exerciseState).toBe(EXERCISE_STATE.COUNTDOWN)
    expect(result.current.countdown).toBe(3)

    // 3 -> 2 -> 1 -> playing
    await advanceCountdown()
    expect(result.current.countdown).toBe(2)

    await advanceCountdown()
    expect(result.current.countdown).toBe(1)

    await advanceCountdown()
    expect(result.current.exerciseState).toBe(EXERCISE_STATE.PLAYING)
    expect(Haptics.impactAsync).toHaveBeenCalled()

    // Cycle 1: phase 0 -> phase 1
    await advanceCycle()
    expect(result.current.currentPhase).toEqual(mockMode.phases[1])
    expect(result.current.cycle).toBe(0)

    // Cycle 1: phase 1 -> Cycle 2 phase 0
    await advanceCycle()
    expect(result.current.currentPhase).toEqual(mockMode.phases[0])
    expect(result.current.cycle).toBe(1)

    // Cycle 2: phase 0 -> phase 1
    await advanceCycle()
    expect(result.current.currentPhase).toEqual(mockMode.phases[1])

    // Cycle 2: phase 1 -> done
    await advanceCycle()
    expect(result.current.exerciseState).toBe(EXERCISE_STATE.DONE)

    // toggle from done -> restarts countdown and resets cycle
    await act(async () => {
      result.current.toggle()
    })
    expect(result.current.exerciseState).toBe(EXERCISE_STATE.COUNTDOWN)
    expect(result.current.cycle).toBe(0)
    expect(result.current.currentPhase).toEqual(mockMode.phases[0])
  })

  it('pauses and resumes when toggling during playing', async () => {
    const { result } = await renderHook(() => useBreathingExercise(), {
      wrapper: createWrapper(),
    })

    await act(async () => {
      result.current.toggle()
    })
    await act(async () => {
      jest.advanceTimersByTime(COUNTDOWN_DURATION * COUNDOWN_LENGTH)
    })
    expect(result.current.exerciseState).toBe(EXERCISE_STATE.PLAYING)

    await act(async () => {
      result.current.toggle()
    })
    expect(result.current.exerciseState).toBe(EXERCISE_STATE.PAUSED)

    await act(async () => {
      result.current.toggle()
    })
    expect(result.current.exerciseState).toBe(EXERCISE_STATE.PLAYING)
  })
})
