import { Button } from '@/components/ui/button'
import { useAuth } from '@/contexts/auth-context'
import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner-native'

type ResendSignupConfirmationButtonProps = {
  email?: string
}

export function ResendSignupConfirmationButton({
  email,
}: ResendSignupConfirmationButtonProps) {
  const { resendSignupConfirmation } = useAuth()

  const { mutateAsync: resendConfirmation, isPending } = useMutation({
    mutationFn: () => resendSignupConfirmation(email),
    onSuccess: () => {
      toast.success('E-mail de confirmação reenviado')
    },
    onError: (error) => {
      toast.error(error.message)
    },
  })

  return (
    <Button
      label="Reenviar e-mail"
      variant="secondary"
      loading={isPending}
      onPress={() => void resendConfirmation().catch(() => {})}
    />
  )
}
