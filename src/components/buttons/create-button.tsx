import { PlusIcon } from 'lucide-react-native'
import { Button, type ButtonProps } from '../ui/button'

type CreateButtonProps = Omit<ButtonProps, 'children'>

export function CreateButton(props: CreateButtonProps) {
  return (
    <Button size="sm" variant="secondary" flexShrink={0} {...props}>
      <PlusIcon />
    </Button>
  )
}
