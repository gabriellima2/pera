import { TextOrFallback } from '@/components/ui/text-or-fallback'

type EntryCardNotesPreviewProps = {
  notes: string | null
  fallback?: string
}

export function EntryCardNotesPreview({
  notes,
  fallback = 'Registro sem anotações',
}: EntryCardNotesPreviewProps) {
  return (
    <TextOrFallback
      value={notes}
      fallback={fallback}
      variant="caption"
      numberOfLines={1}
    />
  )
}
