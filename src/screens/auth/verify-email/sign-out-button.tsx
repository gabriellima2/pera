import { PressableFeedback } from '@/components/ui/pressable-feedback'
import { Text } from '@/components/ui/text'
import { useAuth } from '@/contexts/auth-context'

export function SignOutButton() {
  const { signOut } = useAuth()

  return (
    <PressableFeedback onPress={() => void signOut().catch(() => {})}>
      <Text>Sair da conta</Text>
    </PressableFeedback>
  )
}
