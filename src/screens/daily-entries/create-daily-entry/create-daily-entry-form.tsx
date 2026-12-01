import type { EmotionType } from '@/@types/emotions'
import { EmotionSelector } from '@/components/selectors/emotion-selector'
import { Button } from '@/components/ui/button'
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field'
import { Form } from '@/components/ui/form'
import { Textarea } from '@/components/ui/textarea'
import { EMOTION_TYPE_ENUM } from '@/constants/enums'
import {
  createDailyEntryMutationOptions,
  invalidateDailyEntriesAfterCreate,
} from '@/lib/react-query/data/daily-entries'
import { useForm } from '@tanstack/react-form'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'expo-router'
import { useMemo } from 'react'
import { toast } from 'sonner-native'
import { z } from 'zod'

type CreateDailyEntryFormProps = {
  emotion: string
}

export function CreateDailyEntryForm({ emotion }: CreateDailyEntryFormProps) {
  const queryClient = useQueryClient()
  const router = useRouter()

  const isValidEmotion = useMemo(() => {
    return Object.values(EMOTION_TYPE_ENUM).includes(emotion as EmotionType)
  }, [emotion])

  const { mutateAsync: createDailyEntry } = useMutation({
    ...createDailyEntryMutationOptions(),
    onSuccess: () => {
      toast.success('Registro salvo com sucesso')
      form.reset()
      invalidateDailyEntriesAfterCreate(queryClient)
      router.replace('/(private)/(tabs)/(daily-entries)')
    },
    onError: (error) => {
      toast.error(error.message)
    },
  })

  const form = useForm({
    defaultValues: {
      emotion: isValidEmotion ? emotion : '',
      notes: '',
    },
    validators: {
      onSubmit: createDailyEntrySchema,
    },
    onSubmit: ({ value }) => createDailyEntry(value),
  })

  return (
    <Form>
      <FieldGroup>
        <form.Field
          name="emotion"
          children={(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name}>Emoção</FieldLabel>
                <EmotionSelector
                  id={field.name}
                  value={field.state.value}
                  onSelect={field.handleChange}
                />
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            )
          }}
        />
        <form.Field
          name="notes"
          children={(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name}>Anotações</FieldLabel>
                <Textarea
                  id={field.name}
                  value={field.state.value}
                  placeholder="Digite suas anotações"
                  onChangeText={field.handleChange}
                />
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            )
          }}
        />
      </FieldGroup>

      <form.Subscribe
        selector={(state) => [state.isSubmitting]}
        children={([isSubmitting]) => (
          <Button
            label="Salvar"
            loading={isSubmitting}
            onPress={form.handleSubmit}
          />
        )}
      />
    </Form>
  )
}

const createDailyEntrySchema = z.object({
  emotion: z.string().trim().nonempty('Obrigatório'),
  notes: z.string().trim(),
})
