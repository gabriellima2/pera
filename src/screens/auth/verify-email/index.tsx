import { ResendSignupConfirmationButton } from '@/components/auth/resend-signup-confirmation-button'
import {
  Screen,
  ScreenBody,
  ScreenDescription,
  ScreenHeader,
  ScreenHeading,
  ScreenTitle,
} from '@/components/screens/public-screen'
import { useAuth } from '@/contexts/auth-context'
import { useEffect } from 'react'
import { AppState } from 'react-native'
import { CheckSignupConfirmationButton } from './check-signup-confirmation-button'
import { SignOutButton } from './sign-out-button'

export function VerifyEmailScreen() {
  const { session, refreshSession } = useAuth()

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        void refreshSession().catch(() => {})
      }
    })

    return () => subscription.remove()
  }, [refreshSession])

  const email = session?.user.email
  const destination = email ? `para ${email}` : 'para o seu e-mail'

  return (
    <Screen>
      <ScreenHeader>
        <SignOutButton />
      </ScreenHeader>
      <ScreenBody>
        <ScreenHeading flex={1} justifyContent="center" alignItems="center">
          <ScreenTitle textAlign="center">Confirme seu e-mail</ScreenTitle>
          <ScreenDescription textAlign="center">
            {`O link de confirmação foi enviado ${destination}. Abra o e-mail e toque no link para abrir o Pera e ativar sua conta. Não achou o e-mail? Confira o spam ou aguarde alguns minutos.`}
          </ScreenDescription>
        </ScreenHeading>

        <CheckSignupConfirmationButton />
        <ResendSignupConfirmationButton />
      </ScreenBody>
    </Screen>
  )
}
