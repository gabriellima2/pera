import {
  currentPasswordSchema,
  emailOtpCodeSchema,
  newPasswordWithConfirmationSchema,
} from '@/schemas/auth.schema'
import { z } from 'zod'

export function createChangePasswordSchema(needsReauthentication: boolean) {
  return newPasswordWithConfirmationSchema.extend({
    currentPassword: currentPasswordSchema,
    nonce: needsReauthentication ? emailOtpCodeSchema : z.string(),
  })
}
