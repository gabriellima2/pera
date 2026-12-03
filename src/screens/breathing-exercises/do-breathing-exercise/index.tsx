import type { BreathingMode } from '@/@types/breathing-exercises'
import { BackButton } from '@/components/buttons/back-button'
import { Screen, ScreenHeader } from '@/components/private-screen/screen'
import { Box } from '@/components/ui/box'
import {
  BREATHING_MODE_CONFIGS,
  BREATHING_MODE_ENUM,
} from '@/constants/breathing-exercises'
import { useLocalSearchParams } from 'expo-router'
import { BreathingExerciseActions } from './breathing-exercise-actions'
import { BreathingExerciseCircle } from './breathing-exercise-circle'
import { BreathingExerciseProvider } from './breathing-exercise-context'
import { BreathingExerciseFooter } from './breathing-exercise-footer'
import { BreathingExerciseHeader } from './breathing-exercise-header'

export function DoBreathingExercise() {
  const { mode } = useLocalSearchParams<{ mode?: BreathingMode }>()

  const breathingMode = mode
    ? BREATHING_MODE_CONFIGS[mode]
    : BREATHING_MODE_CONFIGS[BREATHING_MODE_ENUM.DIAPHRAGMATIC]

  return (
    <BreathingExerciseProvider breathingMode={breathingMode}>
      <Screen>
        <ScreenHeader>
          <BackButton />
        </ScreenHeader>

        <BreathingExerciseHeader />

        <Box flex={1} alignItems="center" justifyContent="center">
          <BreathingExerciseCircle />
        </Box>

        <BreathingExerciseFooter>
          <BreathingExerciseActions />
        </BreathingExerciseFooter>
      </Screen>
    </BreathingExerciseProvider>
  )
}
