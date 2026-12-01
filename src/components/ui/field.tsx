import { useMemo } from 'react'
import { Box, type BoxProps } from './box'
import { Label, type LabelProps } from './label'
import { Text, type TextProps } from './text'

export function FieldGroup(props: BoxProps) {
  return <Box gap="lg" {...props} />
}

export function Field(props: BoxProps) {
  return <Box gap="sm" {...props} />
}

export function FieldLabel(props: LabelProps) {
  return <Label {...props} />
}

export function FieldError({
  children,
  errors,
  ...props
}: TextProps & {
  errors?: ({ message?: string } | undefined)[]
}) {
  const content = useMemo(() => {
    if (children) {
      return children
    }

    if (!errors?.length) {
      return null
    }

    const uniqueErrors = [
      ...new Map(errors.map((error) => [error?.message, error])).values(),
    ]

    return uniqueErrors[0]?.message ?? null
  }, [children, errors])

  if (!content) {
    return null
  }

  return (
    <Text color="error" variant="bodyMedium" {...props}>
      {content}
    </Text>
  )
}
