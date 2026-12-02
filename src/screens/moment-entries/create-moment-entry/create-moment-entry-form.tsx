import type { SelectOption } from '@/@types/options'
import { BooleanSelector } from '@/components/selectors/boolean-selector'
import { EmotionSelector } from '@/components/selectors/emotion-selector'
import { SituationSelector } from '@/components/selectors/situation-selector'
import { Button } from '@/components/ui/button'
import { DatePicker } from '@/components/ui/date-picker'
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field'
import { Form } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { isOtherSituationValue } from '@/constants/other-situation'
import {
  createMomentEntryMutationOptions,
  invalidateMomentEntriesAfterCreate,
} from '@/lib/react-query/data/moment-entries'
import { getCurrentDateString } from '@/utils/date'
import { useForm } from '@tanstack/react-form'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'expo-router'
import { toast } from 'sonner-native'
import { z } from 'zod'

type CreateMomentEntryFormProps = {
  situationOptions: SelectOption[]
}

export function CreateMomentEntryForm({
  situationOptions,
}: CreateMomentEntryFormProps) {
  const queryClient = useQueryClient()
  const router = useRouter()

  const { mutateAsync: createMomentEntry } = useMutation({
    ...createMomentEntryMutationOptions(),
    onSuccess: () => {
      toast.success('Registro salvo com sucesso')
      form.reset()
      invalidateMomentEntriesAfterCreate(queryClient)
      router.push('/(private)/(tabs)/(moment-entries)')
    },
    onError: (error) => {
      toast.error(error.message)
    },
  })

  const form = useForm({
    defaultValues: {
      emotion: '',
      notes: '',
      date: getCurrentDateString(),
      rememberDate: false,
      situationId: '',
      situationDescription: '',
    },
    validators: {
      onSubmit: createMomentEntrySchema,
    },
    onSubmit: ({ value }) => createMomentEntry(value),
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
          name="situationId"
          listeners={{
            onChange: () => form.setFieldValue('situationDescription', ''),
          }}
          children={(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name}>Situação</FieldLabel>
                <SituationSelector
                  id={field.name}
                  value={field.state.value}
                  options={situationOptions}
                  onSelect={field.handleChange}
                />
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            )
          }}
        />
        <form.Subscribe
          selector={(state) => [state.values.situationId]}
          children={([situationId]) =>
            isOtherSituationValue(situationId) ? (
              <form.Field
                name="situationDescription"
                children={(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>
                        Descreva a situação
                      </FieldLabel>
                      <Input
                        id={field.name}
                        value={field.state.value}
                        placeholder="Descreva a situação"
                        onChangeText={field.handleChange}
                      />
                      {isInvalid && (
                        <FieldError errors={field.state.meta.errors} />
                      )}
                    </Field>
                  )
                }}
              />
            ) : null
          }
        />
        <form.Field
          name="rememberDate"
          listeners={{
            onChange: () => form.setFieldValue('date', getCurrentDateString()),
          }}
          children={(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name}>Lembrar data?</FieldLabel>
                <BooleanSelector
                  value={field.state.value}
                  onSelect={field.handleChange}
                />
              </Field>
            )
          }}
        />
        <form.Subscribe
          selector={(state) => [state.values.rememberDate]}
          children={([rememberDate]) =>
            rememberDate ? (
              <form.Field
                name="date"
                children={(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>Data</FieldLabel>
                      <DatePicker
                        id={field.name}
                        value={field.state.value}
                        onChangeDate={field.handleChange}
                      />
                      {isInvalid && (
                        <FieldError errors={field.state.meta.errors} />
                      )}
                    </Field>
                  )
                }}
              />
            ) : null
          }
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

const createMomentEntrySchema = z
  .object({
    emotion: z.string().trim().nonempty('Obrigatório'),
    situationId: z.string().trim().nonempty('Obrigatório'),
    situationDescription: z.string().trim(),
    rememberDate: z.boolean(),
    date: z.string().trim(),
    notes: z.string().trim(),
  })
  .superRefine((data, ctx) => {
    if (isOtherSituationValue(data.situationId)) {
      if (!data.situationDescription) {
        ctx.addIssue({
          code: 'custom',
          path: ['situationDescription'],
          message: 'Obrigatório',
        })
      }
    }
    if (data.rememberDate && !data.date) {
      ctx.addIssue({
        code: 'custom',
        path: ['date'],
        message: 'Obrigatório',
      })
    }
  })
