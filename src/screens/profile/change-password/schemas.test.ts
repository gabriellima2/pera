import { createChangePasswordSchema } from '@/screens/profile/change-password/schemas'

describe('createChangePasswordSchema', () => {
  const validPasswords = {
    currentPassword: 'old-password',
    password: 'new-password',
    confirmPassword: 'new-password',
  }

  it('allows empty nonce when needsReauthentication is false', () => {
    const schema = createChangePasswordSchema(false)
    expect(
      schema.safeParse({
        ...validPasswords,
        nonce: '',
      }).success,
    ).toBe(true)
  })

  it('requires valid 6-digit OTP nonce when needsReauthentication is true', () => {
    const schema = createChangePasswordSchema(true)

    expect(
      schema.safeParse({
        ...validPasswords,
        nonce: '',
      }).success,
    ).toBe(false)

    expect(
      schema.safeParse({
        ...validPasswords,
        nonce: '123456',
      }).success,
    ).toBe(true)
  })

  it('still validates password confirmation mismatch', () => {
    const schema = createChangePasswordSchema(false)
    const result = schema.safeParse({
      currentPassword: 'old-password',
      password: 'new-password',
      confirmPassword: 'different-password',
      nonce: '',
    })
    expect(result.success).toBe(false)
  })
})
