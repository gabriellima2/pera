import { checkEmailSearchParamsSchema } from '@/screens/auth/check-email/schemas'

describe('checkEmailSearchParamsSchema', () => {
  it('accepts a valid email string and trims it', () => {
    const result = checkEmailSearchParamsSchema.safeParse({
      email: '  test@example.com  ',
    })
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.email).toBe('test@example.com')
    }
  })

  it('extracts the first element when email is an array', () => {
    const result = checkEmailSearchParamsSchema.safeParse({
      email: ['first@example.com', 'second@example.com'],
    })
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.email).toBe('first@example.com')
    }
  })

  it('rejects missing, empty, or invalid email', () => {
    expect(checkEmailSearchParamsSchema.safeParse({}).success).toBe(false)
    expect(checkEmailSearchParamsSchema.safeParse({ email: '' }).success).toBe(
      false,
    )
    expect(
      checkEmailSearchParamsSchema.safeParse({ email: ['not-an-email'] })
        .success,
    ).toBe(false)
  })
})
