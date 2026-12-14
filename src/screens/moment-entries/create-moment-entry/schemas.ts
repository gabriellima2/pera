import { isOtherSituationValue } from '@/constants/other-situation'
import { z } from 'zod'

export const createMomentEntrySchema = z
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
