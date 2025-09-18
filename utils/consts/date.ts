export const monthMap: Readonly<Record<string, number>> = {
  'Янв.': 0,
  'Февр.': 1,
  'Март': 2,
  'Апр.': 3,
  'Май': 4,
  'Июнь': 5,
  'Июль': 6,
  'Авг.': 7,
  'Сент.': 8,
  'Окт.': 9,
  'Нояб.': 10,
  'Дек.': 11
} as const

export type tMonth =
  | 'Янв.'
  | 'Февр.'
  | 'Март'
  | 'Апр.'
  | 'Май'
  | 'Июнь'
  | 'Июль'
  | 'Авг.'
  | 'Сент.'
  | 'Окт.'
  | 'Нояб.'
  | 'Дек.'

export const Month = {
  jan: 'Январь',
  feb: 'Февраль',
  march: 'Март',
  april: 'Апрель',
  may: 'Май',
  june: 'Июнь',
  july: 'Июль',
  august: 'Август',
  sep: 'Сентябрь',
  oct: 'Октябрь',
  nov: 'Ноябрь',
  dec: 'Декабрь'
}

export function getDateNowPlusYearISO(): string {
  const now = new Date()
  now.setFullYear(now.getFullYear() + 1)
  return now.toISOString()
}

export function getDateTimeISO(): string {
  const date = new Date()
  return date.toISOString().replace('T', ' ').split('.')[0]
}

export function getDateTimeWithOffsetISO(offset: number): string {
  const date = new Date()
  const futureDate = new Date(date.getTime() + offset * 1000)
  return futureDate.toISOString().replace('T', ' ').split('.')[0]
}

export function formatDate(date: {
  day: number,
  month: number,
  year: number
}): string {
  const day = date.day.toString().padStart(2, '0')
  const month = date.month.toString().padStart(2, '0')
  const year = date.year.toString()

  return `${day}.${month}.${year}`
}

export function formatDateUpdate(d?: {
  year: number,
  month: number,
  day: number
}): string {
  const date = d ? new Date(d.year, d.month, d.day) : new Date(1970, 1, 1)
  const format = (date: Date): string => {
    const year = date.getFullYear()
    const month = (date.getMonth()).toString().padStart(2, '0')
    const day = date.getDate().toString().padStart(2, '0')
    return `${year}-${month}-${day}`
  }
  return format(date)
}

export function formatDateToISO(date: {
  year: number,
  month: string,
  day: number
}): string {
  const monthNumber = monthMap[date.month]
  if (!monthNumber) {
    throw new Error('Month is undefined')
  }
  const dateObj = new Date(Date.UTC(date.year, monthNumber, date.day))

  const year = dateObj.getUTCFullYear()
  const month = String(dateObj.getUTCMonth() + 1).padStart(2, '0')
  const day = String(dateObj.getUTCDate()).padStart(2, '0')
  const hours = String(dateObj.getUTCHours()).padStart(2, '0')
  const minutes = String(dateObj.getUTCMinutes()).padStart(2, '0')
  const seconds = String(dateObj.getUTCSeconds()).padStart(2, '0')

  return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}+00:00`
}
