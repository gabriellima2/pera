import type {
  BreathingModeConfig,
  BreathingPhase,
} from '@/@types/breathing-exercises'
import * as Haptics from 'expo-haptics'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type PropsWithChildren,
} from 'react'
import type { StyleProp, ViewStyle } from 'react-native'
import {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'

type BreathingExerciseContextValue = {
  breathingMode: BreathingModeConfig
  exerciseState: ExerciseState
  cycle: number
  countdown: number
  currentPhase: BreathingPhase
  animatedStyle: StyleProp<ViewStyle>
  toggle: () => void
}

const BreathingExerciseContext =
  createContext<BreathingExerciseContextValue | null>(null)

export function useBreathingExercise() {
  const context = useContext(BreathingExerciseContext)
  if (!context) {
    throw new Error(
      'useBreathingExercise must be used within BreathingExerciseProvider',
    )
  }
  return context
}

export function BreathingExerciseProvider({
  breathingMode,
  children,
}: PropsWithChildren<{ breathingMode: BreathingModeConfig }>) {
  const [exerciseState, setExerciseState] = useState<ExerciseState>('idle')
  const [phaseIndex, setPhaseIndex] = useState(0)
  const [cycle, setCycle] = useState(0)
  const [countdown, setCountdown] = useState(3)

  const isPlaying = exerciseState === 'playing'
  const isDone = exerciseState === 'done'
  const isCountdown = exerciseState === 'countdown'

  const currentPhase = breathingMode.phases[phaseIndex]
  const scale = useSharedValue(INITIAL_SCALE)

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }))

  const toggle = useCallback(() => {
    if (exerciseState === 'done') {
      cancelAnimation(scale)
      scale.value = INITIAL_SCALE
      setCycle(0)
      setPhaseIndex(0)
      setExerciseState('countdown')
      return
    }
    if (exerciseState === 'idle') {
      setExerciseState('countdown')
      return
    }
    if (exerciseState === 'paused') {
      setExerciseState('playing')
      return
    }
    if (exerciseState === 'playing') {
      cancelAnimation(scale)
      setExerciseState('paused')
    }
  }, [exerciseState, scale])

  const startCountdown = useCallback(() => {
    setCountdown(3)
    let count = 3

    const interval = setInterval(() => {
      count -= 1
      if (count <= 0) {
        clearInterval(interval)
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
        setExerciseState('playing')
      } else {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft)
        setCountdown(count)
      }
    }, 1000)

    return { interval }
  }, [])

  const startExercise = useCallback(() => {
    const phase = breathingMode.phases[phaseIndex]

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)

    scale.value = withTiming(phase.targetScale, {
      duration: phase.duration,
      easing: Easing.inOut(Easing.ease),
    })

    const timer = setTimeout(() => {
      const nextIndex = (phaseIndex + 1) % breathingMode.phases.length

      if (nextIndex === 0) {
        const nextCycle = cycle + 1
        if (nextCycle >= breathingMode.cycles) {
          setExerciseState('done')
          return
        }
        setCycle(nextCycle)
      }

      setPhaseIndex(nextIndex)
    }, phase.duration)

    return { timer }
  }, [phaseIndex, cycle, breathingMode.phases, breathingMode.cycles, scale])

  const resetScale = useCallback(() => {
    scale.value = withTiming(INITIAL_SCALE, {
      duration: 1200,
      easing: Easing.inOut(Easing.ease),
    })
  }, [scale])

  useEffect(() => {
    if (!isCountdown) return
    const { interval } = startCountdown()
    return () => clearInterval(interval)
  }, [isCountdown, startCountdown])

  useEffect(() => {
    if (!isPlaying) return
    const { timer } = startExercise()
    return () => {
      clearTimeout(timer)
      cancelAnimation(scale)
    }
  }, [isPlaying, scale, startExercise])

  useEffect(() => {
    if (!isDone) return
    resetScale()
  }, [isDone, resetScale])

  const value: BreathingExerciseContextValue = {
    breathingMode,
    exerciseState,
    cycle,
    countdown,
    currentPhase,
    animatedStyle,
    toggle,
  }

  return (
    <BreathingExerciseContext.Provider value={value}>
      {children}
    </BreathingExerciseContext.Provider>
  )
}

type ExerciseState = 'idle' | 'countdown' | 'playing' | 'paused' | 'done'

const INITIAL_SCALE = 0.45
