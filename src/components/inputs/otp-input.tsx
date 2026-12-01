import { AUTH_EMAIL_OTP_LENGTH } from '@/lib/supabase/auth-config'
import { Input, type InputProps } from '../ui/input'

type OtpInputProps = Omit<
  InputProps,
  'keyboardType' | 'autoComplete' | 'textContentType' | 'maxLength'
>

export function OtpInput(props: OtpInputProps) {
  return (
    <Input
      keyboardType="number-pad"
      autoComplete="one-time-code"
      textContentType="oneTimeCode"
      maxLength={AUTH_EMAIL_OTP_LENGTH}
      {...props}
    />
  )
}
