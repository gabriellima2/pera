import { theme } from '@/theme'
import Animated from 'react-native-reanimated'
import { useBreathingExercise } from './breathing-exercise-context'

export function BreathingExerciseCircle() {
  const { animatedStyle } = useBreathingExercise()

  return (
    <Animated.View
      style={[
        animatedStyle,
        {
          width: CIRCLE_SIZE,
          height: CIRCLE_SIZE,
          borderRadius: CIRCLE_SIZE / 2,
          backgroundColor: theme.colors.breathingCircle,
        },
      ]}
    />
  )
}

const CIRCLE_SIZE = 200
