import { formatDate as dateFnsFormatDate, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'

export function getDateString(date: Date) {
  return `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}`
}

export function getCurrentDateString() {
  return getDateString(new Date())
}

export function getNowISOString() {
  return new Date().toISOString()
}

export function formatDate(date: Date | string, format = 'dd/MM/yyyy') {
  const dateObject = typeof date === 'string' ? parseISO(date) : date
  return dateFnsFormatDate(dateObject, format, { locale: ptBR })
}
