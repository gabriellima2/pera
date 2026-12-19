import { Button } from '@/components/ui/button'
import { useAuth } from '@/contexts/auth-context'
import { useMutation } from '@tanstack/react-query'
import { useRouter } from 'expo-router'
import { toast } from 'sonner-native'

export function CancelResetPasswordButton() {
  const { cancelPasswordRecovery } = useAuth()
  const router = useRouter()

  const { mutateAsync: cancel, isPending } = useMutation({
    mutationFn: cancelPasswordRecovery,
    onSuccess: () => {
      router.replace('/(auth)/sign-in')
    },
    onError: (error) => {
      toast.error(error.message)
    },
  })

  return (
    <Button
      label="Cancelar"
      variant="secondary"
      loading={isPending}
      onPress={() => void cancel().catch(() => {})}
    />
  )
}
