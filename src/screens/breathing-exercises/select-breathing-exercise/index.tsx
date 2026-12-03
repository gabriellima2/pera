import {
  ScreenHeader,
  ScreenList,
  ScreenScrollView,
  ScreenTitle,
} from '@/components/private-screen/screen'
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { ChevronRightIcon } from '@/components/ui/chevron-right-icon'
import { PressableFeedback } from '@/components/ui/pressable-feedback'
import { Text } from '@/components/ui/text'
import { BREATHING_EXERCISE_OPTIONS } from '@/constants/breathing-exercises'
import { Link } from 'expo-router'

export function SelectBreathingExercise() {
  return (
    <ScreenScrollView bottomTabSpacing>
      <ScreenHeader>
        <ScreenTitle>Escolha uma técnica para começar</ScreenTitle>
      </ScreenHeader>

      <ScreenList>
        {BREATHING_EXERCISE_OPTIONS.map((option) => (
          <Link
            key={option.mode}
            href={{
              pathname: '/do-breathing-exercise',
              params: { mode: option.mode },
            }}
            asChild
          >
            <PressableFeedback>
              <Card>
                <CardHeader>
                  <CardTitle>{option.label}</CardTitle>
                  <CardDescription>{option.description}</CardDescription>
                  <Text variant="caption">{option.detail}</Text>
                </CardHeader>
                <ChevronRightIcon />
              </Card>
            </PressableFeedback>
          </Link>
        ))}
      </ScreenList>
    </ScreenScrollView>
  )
}
