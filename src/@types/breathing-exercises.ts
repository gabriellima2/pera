export type BreathingMode = 'diaphragmatic' | 'box' | '478' | 'coherent'

export type BreathingExerciseOption = {
  mode: BreathingMode
  label: string
  description: string
  detail: string
}

export type BreathingPhase = {
  label: string
  duration: number
  targetScale: number
}

export type BreathingModeConfig = {
  label: string
  phases: BreathingPhase[]
  cycles: number
}
