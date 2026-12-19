import type { SelectOption } from '@/@types/options'
import { Chip, ChipGroup } from '@/components/ui/chip'
import { StateText } from '../ui/state-text'

type SituationSelectorProps = {
  id?: string
  value: string
  options: SelectOption[]
  onSelect: (value: string) => void
}

export function SituationSelector({
  id,
  value,
  options,
  onSelect,
}: SituationSelectorProps) {
  if (!options || options.length === 0) {
    return <StateText textAlign="left">Nenhuma situação encontrada</StateText>
  }

  return (
    <ChipGroup aria-labelledby={id}>
      {options.map((option) => {
        const isSelected = value === option.value
        return (
          <Chip
            key={option.value}
            label={option.label}
            variant={isSelected ? 'accent' : undefined}
            accessibilityState={{ selected: isSelected }}
            onPress={() => onSelect(option.value)}
          />
        )
      })}
    </ChipGroup>
  )
}
