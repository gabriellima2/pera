import { Box } from '@/components/ui/box'
import { Text } from '@/components/ui/text'
import { BREATHING_EXERCISE_OPTIONS } from '@/constants/breathing-exercises'
import { PADDING_BOTTOM_FORM_FOOTER_HEIGHT } from '@/constants/styles'
import { theme } from '@/theme'
import { Link } from 'expo-router'
import { ChevronRightIcon } from 'lucide-react-native'
import { Pressable, ScrollView } from 'react-native'

export function SelectBreathingExercise() {
  return (
    <Box flex={1} backgroundColor="background">
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingBottom: PADDING_BOTTOM_FORM_FOOTER_HEIGHT,
        }}
      >
        <Box px="md" justifyContent="center" height={42} my="lg">
          <Text variant="title">Escolha uma técnica para começar</Text>
        </Box>

        <Box px="md" gap="sm">
          {BREATHING_EXERCISE_OPTIONS.map((option) => (
            <Link
              key={option.mode}
              href={{
                pathname: '/do-breathing-exercise',
                params: { mode: option.mode },
              }}
              asChild
            >
              <Pressable>
                {({ pressed }) => (
                  <Box
                    backgroundColor="surface"
                    px="md"
                    py="lg"
                    borderRadius="lg"
                    flexDirection="row"
                    alignItems="center"
                    gap="md"
                    opacity={pressed ? 0.8 : 1}
                  >
                    <Box flex={1} gap="xs">
                      <Text variant="subtitle">{option.label}</Text>
                      <Text>{option.description}</Text>
                      <Text variant="caption">{option.detail}</Text>
                    </Box>
                    <ChevronRightIcon
                      size={16}
                      color={theme.colors.foregroundSecondary}
                    />
                  </Box>
                )}
              </Pressable>
            </Link>
          ))}
        </Box>
      </ScrollView>
    </Box>
  )
}
