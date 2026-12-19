import { BackButton } from '@/components/buttons/back-button'
import { OtpInput } from '@/components/inputs/otp-input'
import { PasswordInput } from '@/components/inputs/password-input'
import {
  ScreenHeader,
  ScreenScrollView,
  ScreenTitle,
} from '@/components/private-screen/screen'
import { Button } from '@/components/ui/button'
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field'
import { Form, FormFooter } from '@/components/ui/form'
import { useAuth } from '@/contexts/auth-context'
import { ReauthenticationRequiredError } from '@/errors/reauthenticated-required-error'
import { isReauthenticationNeeded } from '@/lib/supabase/auth-errors'
import { useForm } from '@tanstack/react-form'
import { useMutation } from '@tanstack/react-query'
import { useRouter } from 'expo-router'
import { useMemo, useState } from 'react'
import { toast } from 'sonner-native'
import { createChangePasswordSchema } from './schemas'

type ChangePasswordFormValues = {
  currentPassword: string
  password: string
  confirmPassword: string
  nonce: string
}

type ChangePasswordMutationInput = ChangePasswordFormValues & {
  needsReauthentication: boolean
}

export function ChangePasswordScreen() {
  const { changePassword, requestReauthentication } = useAuth()
  const [needsReauthentication, setNeedsReauthentication] = useState(false)
  const router = useRouter()

  const { mutateAsync: changePasswordMutation } = useMutation({
    mutationFn: async ({
      currentPassword,
      password,
      nonce,
      needsReauthentication: requiresNonce,
    }: ChangePasswordMutationInput) => {
      try {
        await changePassword({
          currentPassword,
          newPassword: password,
          ...(requiresNonce ? { nonce } : {}),
        })
      } catch (error) {
        if (!requiresNonce && isReauthenticationNeeded(error)) {
          await requestReauthentication()
          throw new ReauthenticationRequiredError()
        }

        throw error
      }
    },
    onSuccess: () => {
      toast.success('Senha atualizada')
      router.back()
    },
    onError: (error) => {
      if (error instanceof ReauthenticationRequiredError) {
        setNeedsReauthentication(true)
        toast.success('Enviamos um código de confirmação para seu e-mail')
        return
      }
      toast.error(error.message)
    },
  })

  const { mutateAsync: resendReauthCode, isPending: isResendingCode } =
    useMutation({
      mutationFn: requestReauthentication,
      onSuccess: () => {
        toast.success('Código de confirmação reenviado para seu e-mail')
      },
      onError: (error) => {
        toast.error(error.message)
      },
    })

  const changePasswordSchema = useMemo(
    () => createChangePasswordSchema(needsReauthentication),
    [needsReauthentication],
  )

  const form = useForm({
    defaultValues: {
      currentPassword: '',
      password: '',
      confirmPassword: '',
      nonce: '',
    },
    validators: {
      onSubmit: changePasswordSchema,
    },
    onSubmit: ({ value }) =>
      changePasswordMutation({
        ...value,
        needsReauthentication,
      }).catch(() => {}),
  })

  return (
    <ScreenScrollView>
      <ScreenHeader>
        <BackButton />
        <ScreenTitle>Alterar senha</ScreenTitle>
      </ScreenHeader>

      <Form>
        <FieldGroup>
          <form.Field
            name="currentPassword"
            children={(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel htmlFor={field.name}>Senha atual</FieldLabel>
                  <PasswordInput
                    id={field.name}
                    value={field.state.value}
                    onChangeText={field.handleChange}
                    onBlur={field.handleBlur}
                    testID="current-password-input"
                  />
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              )
            }}
          />
          <form.Field
            name="password"
            children={(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel htmlFor={field.name}>Nova senha</FieldLabel>
                  <PasswordInput
                    id={field.name}
                    newPassword
                    value={field.state.value}
                    onChangeText={field.handleChange}
                    onBlur={field.handleBlur}
                    testID="new-password-input"
                  />
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              )
            }}
          />
          <form.Field
            name="confirmPassword"
            children={(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel htmlFor={field.name}>
                    Confirmar nova senha
                  </FieldLabel>
                  <PasswordInput
                    id={field.name}
                    newPassword
                    value={field.state.value}
                    onChangeText={field.handleChange}
                    onBlur={field.handleBlur}
                    testID="confirm-password-input"
                  />
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              )
            }}
          />
          {needsReauthentication && (
            <form.Field
              name="nonce"
              children={(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name}>
                      Código de confirmação
                    </FieldLabel>
                    <OtpInput
                      id={field.name}
                      value={field.state.value}
                      onChangeText={field.handleChange}
                      onBlur={field.handleBlur}
                      testID="nonce-input"
                    />
                    {isInvalid && (
                      <FieldError errors={field.state.meta.errors} />
                    )}
                  </Field>
                )
              }}
            />
          )}
        </FieldGroup>

        <FormFooter>
          <form.Subscribe
            selector={(state) => [state.isSubmitting]}
            children={([isSubmitting]) => (
              <Button
                label="Salvar senha"
                loading={isSubmitting}
                onPress={form.handleSubmit}
              />
            )}
          />
          {needsReauthentication && (
            <Button
              label="Reenviar código de confirmação"
              variant="secondary"
              loading={isResendingCode}
              onPress={() => void resendReauthCode().catch(() => {})}
            />
          )}
        </FormFooter>
      </Form>
    </ScreenScrollView>
  )
}
