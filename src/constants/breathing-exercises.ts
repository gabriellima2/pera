import type {
  BreathingExerciseOption,
  BreathingMode,
  BreathingModeConfig,
} from '@/@types/breathing-exercises'

export const BREATHING_MODE_ENUM: Record<
  'DIAPHRAGMATIC' | 'BOX' | '478' | 'COHERENT',
  BreathingMode
> = {
  DIAPHRAGMATIC: 'diaphragmatic',
  BOX: 'box',
  '478': '478',
  COHERENT: 'coherent',
}

export const BREATHING_MODE_LABELS: Record<string, string> = {
  [BREATHING_MODE_ENUM.DIAPHRAGMATIC]: 'Diafragmática',
  [BREATHING_MODE_ENUM.BOX]: 'Box',
  [BREATHING_MODE_ENUM['478']]: '4-7-8',
  [BREATHING_MODE_ENUM.COHERENT]: 'Coerente',
}

export const BREATHING_EXERCISE_OPTIONS: BreathingExerciseOption[] = [
  {
    mode: BREATHING_MODE_ENUM.DIAPHRAGMATIC,
    label: BREATHING_MODE_LABELS[BREATHING_MODE_ENUM.DIAPHRAGMATIC],
    description: 'Respiração lenta e profunda pelo diafragma.',
    detail: '4s inspira · 4s expira · 6 ciclos',
  },
  {
    mode: BREATHING_MODE_ENUM.BOX,
    label: BREATHING_MODE_LABELS[BREATHING_MODE_ENUM.BOX],
    description: 'Quatro fases iguais para acalmar o sistema nervoso.',
    detail: '4s × 4 fases · 4 ciclos',
  },
  {
    mode: BREATHING_MODE_ENUM['478'],
    label: BREATHING_MODE_LABELS[BREATHING_MODE_ENUM['478']],
    description: 'Técnica relaxante indicada para ansiedade e sono.',
    detail: '4s · 7s · 8s · 4 ciclos',
  },
  {
    mode: BREATHING_MODE_ENUM.COHERENT,
    label: BREATHING_MODE_LABELS[BREATHING_MODE_ENUM.COHERENT],
    description:
      'Cinco segundos em cada fase para equilibrar o ritmo cardíaco.',
    detail: '5s inspira · 5s expira · 5 ciclos',
  },
]

export const BREATHING_MODE_CONFIGS: Record<string, BreathingModeConfig> = {
  [BREATHING_MODE_ENUM.DIAPHRAGMATIC]: {
    label: BREATHING_MODE_LABELS[BREATHING_MODE_ENUM.DIAPHRAGMATIC],
    phases: [
      { label: 'Inspire', duration: 4000, targetScale: 1 },
      { label: 'Expire', duration: 4000, targetScale: 0.45 },
    ],
    cycles: 6,
  },
  [BREATHING_MODE_ENUM.BOX]: {
    label: BREATHING_MODE_LABELS[BREATHING_MODE_ENUM.BOX],
    phases: [
      { label: 'Inspire', duration: 4000, targetScale: 1 },
      { label: 'Segure', duration: 4000, targetScale: 1 },
      { label: 'Expire', duration: 4000, targetScale: 0.45 },
      { label: 'Segure', duration: 4000, targetScale: 0.45 },
    ],
    cycles: 4,
  },
  [BREATHING_MODE_ENUM['478']]: {
    label: BREATHING_MODE_LABELS[BREATHING_MODE_ENUM['478']],
    phases: [
      { label: 'Inspire', duration: 4000, targetScale: 1 },
      { label: 'Segure', duration: 7000, targetScale: 1 },
      { label: 'Expire', duration: 8000, targetScale: 0.45 },
    ],
    cycles: 4,
  },
  [BREATHING_MODE_ENUM.COHERENT]: {
    label: BREATHING_MODE_LABELS[BREATHING_MODE_ENUM.COHERENT],
    phases: [
      { label: 'Inspire', duration: 5000, targetScale: 1 },
      { label: 'Expire', duration: 5000, targetScale: 0.45 },
    ],
    cycles: 5,
  },
}
