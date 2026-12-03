import { Box } from '@/components/ui/box'
import { Text } from '@/components/ui/text'
import { useBreathingExercise } from './breathing-exercise-context'

export function BreathingExerciseHeader() {
  const { exerciseState, breathingMode, currentPhase, cycle, countdown } =
    useBreathingExercise()

  const title =
    exerciseState in TITLE_BY_STATE
      ? TITLE_BY_STATE[exerciseState as keyof typeof TITLE_BY_STATE]
      : exerciseState === 'idle'
        ? `Respiração ${breathingMode.label}`
        : currentPhase.label

  const subtitle =
    exerciseState === 'countdown'
      ? COUNTDOWN_FOCUS_HINT
      : SUBTITLE_BY_STATE[exerciseState as keyof typeof SUBTITLE_BY_STATE]

  return (
    <Box
      alignItems="center"
      alignSelf="stretch"
      height={HEADER_BLOCK_HEIGHT}
      justifyContent="flex-start"
    >
      <Box alignItems="center" alignSelf="stretch" gap="xs">
        {exerciseState === 'countdown' ? (
          <Text
            variant="title"
            textAlign="center"
            style={{ fontSize: 64, lineHeight: 64 }}
            color="foreground"
          >
            {countdown}
          </Text>
        ) : (
          <Text variant="title" textAlign="center">
            {title}
          </Text>
        )}
        {exerciseState === 'playing' && (
          <Text variant="bodyMuted" textAlign="center">
            Ciclo {cycle + 1} de {breathingMode.cycles}
          </Text>
        )}
        {subtitle ? (
          <Text variant="bodyMuted" textAlign="center" numberOfLines={3}>
            {subtitle}
          </Text>
        ) : null}
      </Box>
    </Box>
  )
}

const TITLE_BY_STATE = {
  done: 'Concluído!',
  paused: 'Pausado',
} as const

const SUBTITLE_BY_STATE = {
  idle: 'Encontre uma posição confortável e relaxe',
  paused: 'Continue quando estiver pronto',
  done: 'Parabéns! Você concluiu o exercício.',
} as const

const COUNTDOWN_FOCUS_HINT = 'Foque na sua respiração...'

const HEADER_BLOCK_HEIGHT = 120
