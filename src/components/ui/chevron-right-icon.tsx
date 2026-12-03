import { theme } from '@/theme'
import {
  ChevronRightIcon as LucideChevronRightIcon,
  type LucideProps,
} from 'lucide-react-native'

export function ChevronRightIcon({
  size = 16,
  color = theme.colors.foregroundSecondary,
  ...props
}: LucideProps) {
  return <LucideChevronRightIcon size={size} color={color} {...props} />
}
