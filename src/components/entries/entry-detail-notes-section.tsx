import { LabeledValue } from '@/components/ui/labeled-value'
import { TextOrFallback } from '@/components/ui/text-or-fallback'
import { theme } from '@/theme'
import { ScrollView } from 'react-native-gesture-handler'

type EntryDetailNotesSectionProps = {
  notes: string | null
  fallback?: string
}

export function EntryDetailNotesSection({
  notes,
  fallback = 'Registro sem anotações',
}: EntryDetailNotesSectionProps) {
  return (
    <LabeledValue label="Anotações">
      <ScrollView
        style={{ maxHeight: 160, paddingRight: theme.spacing.md }}
        nestedScrollEnabled
        showsVerticalScrollIndicator
      >
        <TextOrFallback value={notes} fallback={fallback} variant="bodyMuted" />
      </ScrollView>
    </LabeledValue>
  )
}
