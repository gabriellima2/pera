import { formatDate as dateFnsFormatDate, isValid, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'

export function getDateString(date: Date) {
  return `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}`
}

/** Parses a `YYYY-MM-DD` calendar date in local time (not UTC midnight). */
export function parseDateString(value: string) {
  const date = parseISO(value.trim())
  return isValid(date) ? date : null
}

export function formatDate(date: Date | string, format = 'dd/MM/yyyy') {
  const dateObject = typeof date === 'string' ? parseISO(date) : date

  if (!isValid(dateObject)) {
    return ''
  }

  return dateFnsFormatDate(dateObject, format, { locale: ptBR })
}

export function getCurrentDateString() {
  return getDateString(new Date())
}
