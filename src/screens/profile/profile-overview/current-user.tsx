import { Avatar, AvatarInitials } from '@/components/ui/avatar'
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { useAuth } from '@/contexts/auth-context'

export function CurrentUser() {
  const { session } = useAuth()

  const email = session?.user.email ?? ''
  const name =
    (session?.user.user_metadata?.name as string | undefined)?.trim() || '—'

  return (
    <Card>
      <Avatar>
        <AvatarInitials name={name} />
      </Avatar>
      <CardHeader>
        <CardTitle>{name}</CardTitle>
        {email && <CardDescription>{email}</CardDescription>}
      </CardHeader>
    </Card>
  )
}
