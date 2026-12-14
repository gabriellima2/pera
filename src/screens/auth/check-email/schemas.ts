import { z } from 'zod'

export const checkEmailSearchParamsSchema = z.object({
  email: z.preprocess(
    (value) => (Array.isArray(value) ? value[0] : value),
    z.string().trim().min(1).check(z.email()),
  ),
})
