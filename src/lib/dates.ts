/** Fecha de calendario en formato yyyy-MM-dd. Toda la aritmética es en UTC. */
export type IsoDate = string

const DAY_MS = 86_400_000

const toUtc = (date: IsoDate): number => Date.parse(`${date}T00:00:00Z`)

export const addDays = (date: IsoDate, days: number): IsoDate =>
  new Date(toUtc(date) + days * DAY_MS).toISOString().slice(0, 10)

export const diffDays = (from: IsoDate, to: IsoDate): number =>
  Math.round((toUtc(to) - toUtc(from)) / DAY_MS)

/** 0 = domingo, 6 = sábado */
export const weekDay = (date: IsoDate): number => new Date(toUtc(date)).getUTCDay()

export const yearOf = (date: IsoDate): number => Number(date.slice(0, 4))

export function today(now = new Date()): IsoDate {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

export const formatDate = (date: IsoDate): string =>
  new Intl.DateTimeFormat('es-CO', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(toUtc(date))
