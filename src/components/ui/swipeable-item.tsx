import { useCallback, useRef, type ComponentProps, type ReactNode } from 'react'
import ReanimatedSwipeable, {
  type SwipeableMethods,
} from 'react-native-gesture-handler/ReanimatedSwipeable'

type ReanimatedSwipeableProps = ComponentProps<typeof ReanimatedSwipeable>

export type SwipeableItemProps = Pick<
  ReanimatedSwipeableProps,
  'renderLeftActions' | 'renderRightActions'
> & {
  children: ReactNode
  onSwipeLeft?: () => void
  onSwipeRight?: () => void
}

export function SwipeableItem({
  children,
  onSwipeLeft,
  onSwipeRight,
  ...props
}: SwipeableItemProps) {
  const swipeableRef = useRef<SwipeableMethods>(null)

  const handleSwipeableOpen = useCallback(
    (direction: 'left' | 'right') => {
      swipeableRef.current?.close()
      if (direction === 'right') {
        onSwipeRight?.()
      } else if (direction === 'left') {
        onSwipeLeft?.()
      }
    },
    [onSwipeLeft, onSwipeRight],
  )

  return (
    <ReanimatedSwipeable
      ref={swipeableRef}
      overshootLeft={false}
      overshootRight={false}
      onSwipeableOpen={handleSwipeableOpen}
      {...props}
    >
      {children}
    </ReanimatedSwipeable>
  )
}
