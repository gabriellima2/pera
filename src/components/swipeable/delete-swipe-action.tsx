import {
  SwipeAction,
  type SwipeActionProps,
} from '@/components/ui/swipe-action'
import { theme } from '@/theme'
import { Trash2 } from 'lucide-react-native'

type DeleteSwipeActionProps = Pick<SwipeActionProps, 'side'>

export function DeleteSwipeAction(props: DeleteSwipeActionProps) {
  return (
    <SwipeAction {...props} backgroundColor="deleteSwipe">
      <Trash2 size={24} color={theme.colors.deleteSwipeForeground} />
    </SwipeAction>
  )
}
