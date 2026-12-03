import { Box } from '@/components/ui/box'
import { Button } from '@/components/ui/button'
import { theme } from '@/theme'
import { useRouter } from 'expo-router'
import {
  CheckIcon,
  PauseIcon,
  PlayIcon,
  RefreshCcwIcon,
  type LucideIcon,
} from 'lucide-react-native'
import { useBreathingExercise } from './breathing-exercise-context'

export function BreathingExerciseActions() {
  const { exerciseState, toggle } = useBreathingExercise()
  const router = useRouter()

  if (exerciseState === 'countdown') {
    return null
  }

  if (exerciseState === 'done') {
    return (
      <Box
        flexDirection="row"
        gap="md"
        alignItems="center"
        justifyContent="center"
      >
        <Button
          variant="secondary"
          accessibilityLabel="Reiniciar"
          onPress={toggle}
        >
          <RefreshCcwIcon color={theme.colors.surfaceForeground} size={18} />
        </Button>
        <Button
          label="Finalizar"
          iconLeft={
            <CheckIcon color={theme.colors.accentForeground} size={18} />
          }
          onPress={() => router.push('/(private)/(tabs)/(breathing-exercises)')}
        />
      </Box>
    )
  }

  const { label, Icon } = PRIMARY_ACTION_BY_STATE[exerciseState]

  return (
    <Button
      label={label}
      iconLeft={<Icon color={theme.colors.accentForeground} size={18} />}
      onPress={toggle}
    />
  )
}

const PRIMARY_ACTION_BY_STATE: Record<
  'idle' | 'playing' | 'paused',
  { label: string; Icon: LucideIcon }
> = {
  idle: { label: 'Iniciar', Icon: PlayIcon },
  playing: { label: 'Pausar', Icon: PauseIcon },
  paused: { label: 'Continuar', Icon: PlayIcon },
}
