import {
  AUTH_EMAIL_OTP_LENGTH,
  AUTH_PASSWORD_MIN_LENGTH,
  AUTH_USER_NAME_MAX_LENGTH,
} from '@/lib/supabase/auth-config'
import {
  currentPasswordSchema,
  emailOtpCodeSchema,
  emailSchema,
  newPasswordSchema,
  newPasswordWithConfirmationSchema,
  userNameSchema,
} from '@/schemas/auth.schema'

describe('auth.schema', () => {
  describe('currentPasswordSchema', () => {
    it('accepts non-empty password and trims whitespace', () => {
      expect(currentPasswordSchema.parse('  secret  ')).toBe('secret')
    })

    it('rejects empty or whitespace-only password', () => {
      expect(currentPasswordSchema.safeParse('   ').success).toBe(false)
    })
  })

  describe('newPasswordSchema', () => {
    it('accepts password meeting minimum length', () => {
      const valid = 'a'.repeat(AUTH_PASSWORD_MIN_LENGTH)
      expect(newPasswordSchema.safeParse(valid).success).toBe(true)
    })

    it('rejects password shorter than minimum length', () => {
      const short = 'a'.repeat(AUTH_PASSWORD_MIN_LENGTH - 1)
      expect(newPasswordSchema.safeParse(short).success).toBe(false)
    })
  })

  describe('newPasswordWithConfirmationSchema', () => {
    it('passes when password and confirmPassword match', () => {
      const result = newPasswordWithConfirmationSchema.safeParse({
        password: 'password123',
        confirmPassword: 'password123',
      })
      expect(result.success).toBe(true)
    })

    it('fails with error on confirmPassword when passwords do not match', () => {
      const result = newPasswordWithConfirmationSchema.safeParse({
        password: 'password123',
        confirmPassword: 'password456',
      })
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].path).toEqual(['confirmPassword'])
      }
    })
  })

  describe('emailSchema', () => {
    it('accepts valid email and trims whitespace', () => {
      expect(emailSchema.parse('  user@example.com  ')).toBe('user@example.com')
    })

    it('rejects invalid email or empty string', () => {
      expect(emailSchema.safeParse('').success).toBe(false)
      expect(emailSchema.safeParse('invalid-email').success).toBe(false)
    })
  })

  describe('userNameSchema', () => {
    it('accepts valid name within max length', () => {
      expect(userNameSchema.parse('  Gabriel  ')).toBe('Gabriel')
    })

    it('rejects empty name or name exceeding max length', () => {
      expect(userNameSchema.safeParse('   ').success).toBe(false)
      expect(
        userNameSchema.safeParse('a'.repeat(AUTH_USER_NAME_MAX_LENGTH + 1))
          .success,
      ).toBe(false)
    })
  })

  describe('emailOtpCodeSchema', () => {
    it('accepts numeric OTP with exact required length', () => {
      const code = '1'.repeat(AUTH_EMAIL_OTP_LENGTH)
      expect(emailOtpCodeSchema.safeParse(` ${code} `).success).toBe(true)
    })

    it('rejects non-numeric or wrong length OTP', () => {
      expect(emailOtpCodeSchema.safeParse('12345a').success).toBe(false)
      expect(
        emailOtpCodeSchema.safeParse('1'.repeat(AUTH_EMAIL_OTP_LENGTH - 1))
          .success,
      ).toBe(false)
      expect(
        emailOtpCodeSchema.safeParse('1'.repeat(AUTH_EMAIL_OTP_LENGTH + 1))
          .success,
      ).toBe(false)
    })
  })
})
