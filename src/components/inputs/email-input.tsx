import { Input, type InputProps } from '../ui/input'

type EmailInputProps = Omit<
  InputProps,
  'autoCapitalize' | 'keyboardType' | 'autoComplete'
>

export function EmailInput(props: EmailInputProps) {
  return (
    <Input
      autoCapitalize="none"
      keyboardType="email-address"
      autoComplete="email"
      placeholder="email@exemplo.com"
      {...props}
    />
  )
}
