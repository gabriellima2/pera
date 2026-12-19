import { Button } from '@/components/ui/button'
import { useAuth } from '@/contexts/auth-context'
import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner-native'

export function CheckSignupConfirmationButton() {
  const { refreshSession } = useAuth()

  const { mutateAsync: refreshSessionMutation, isPending } = useMutation({
    mutationFn: refreshSession,
    onSuccess: ({ verified }) => {
      if (!verified) {
        toast.info(
          'Ainda não detectamos a confirmação. Tente novamente em instantes.',
        )
      }
    },
    onError: (error) => {
      toast.error(error.message)
    },
  })

  return (
    <Button
      label="Já confirmei"
      loading={isPending}
      onPress={() => void refreshSessionMutation().catch(() => {})}
    />
  )
}
