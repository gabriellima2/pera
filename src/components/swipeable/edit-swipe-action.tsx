import {
  SwipeAction,
  type SwipeActionProps,
} from '@/components/ui/swipe-action'
import { theme } from '@/theme'
import { Pencil } from 'lucide-react-native'

type EditSwipeActionProps = Pick<SwipeActionProps, 'side'>

export function EditSwipeAction(props: EditSwipeActionProps) {
  return (
    <SwipeAction {...props} backgroundColor="editSwipe">
      <Pencil size={24} color={theme.colors.editSwipeForeground} />
    </SwipeAction>
  )
}
