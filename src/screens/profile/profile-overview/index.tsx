import {
  ScreenHeader,
  ScreenList,
  ScreenScrollView,
  ScreenTitle,
} from '@/components/private-screen/screen'
import {
  Section,
  SectionGroup,
  SectionTitle,
} from '@/components/private-screen/section'
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { ChevronRightIcon } from '@/components/ui/chevron-right-icon'
import { PressableFeedback } from '@/components/ui/pressable-feedback'
import { Link } from 'expo-router'
import { CurrentUser } from './current-user'
import { SignOutButton } from './sign-out-button'

export function ProfileScreen() {
  return (
    <ScreenScrollView bottomTabSpacing>
      <ScreenHeader>
        <ScreenTitle>Perfil</ScreenTitle>
      </ScreenHeader>

      <SectionGroup>
        <CurrentUser />

        <Section>
          <SectionTitle>Segurança</SectionTitle>
          <ScreenList>
            <Link href="/(private)/(tabs)/(profile)/change-password" asChild>
              <PressableFeedback>
                <Card>
                  <CardHeader>
                    <CardTitle>Alterar senha</CardTitle>
                    <CardDescription>
                      Atualize a senha de acesso da sua conta
                    </CardDescription>
                  </CardHeader>
                  <ChevronRightIcon />
                </Card>
              </PressableFeedback>
            </Link>
          </ScreenList>
        </Section>

        <SignOutButton />
      </SectionGroup>
    </ScreenScrollView>
  )
}
