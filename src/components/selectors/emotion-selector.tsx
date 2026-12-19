import { EMOTION_ICONS, EMOTION_LABELS, EMOTIONS } from '@/constants/emotions'
import { Pressable } from 'react-native'
import { Box } from '../ui/box'
import { Text } from '../ui/text'

type EmotionSelectorProps = {
  id?: string
  value: string
  onSelect: (emotion: string) => void
}

export function EmotionSelector({ id, value, onSelect }: EmotionSelectorProps) {
  return (
    <Box aria-labelledby={id} flexDirection="row" flexWrap="wrap" gap="sm">
      {EMOTIONS.map((emotion) => {
        const isSelected = value === emotion
        return (
          <Pressable
            key={emotion}
            accessibilityRole="button"
            accessibilityLabel={EMOTION_LABELS[emotion]}
            accessibilityState={{ selected: isSelected }}
            onPress={() => onSelect(emotion)}
            style={{
              flexBasis: '25%',
              flexGrow: 1,
              flexShrink: 0,
            }}
          >
            <Box
              aspectRatio={1}
              borderRadius="lg"
              alignItems="center"
              justifyContent="center"
              gap="sm"
              borderWidth={1}
              borderColor={isSelected ? 'accent' : 'border'}
              backgroundColor={isSelected ? 'accentSoft' : 'surface'}
            >
              <Text fontSize={28} lineHeight={32}>
                {EMOTION_ICONS[emotion]}
              </Text>
              <Text variant="caption">{EMOTION_LABELS[emotion]}</Text>
            </Box>
          </Pressable>
        )
      })}
    </Box>
  )
}
