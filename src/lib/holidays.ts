import { addDays, weekDay, type IsoDate } from './dates'

type MonthDay = `${string}-${string}`

const FIXED: MonthDay[] = ['01-01', '05-01', '07-20', '08-07', '12-08', '12-25']

/** Ley 51 de 1983 (Emiliani): si no caen lunes, pasan al lunes siguiente. */
const MOVABLE: MonthDay[] = ['01-06', '03-19', '06-29', '08-15', '10-12', '11-01', '11-11']

/** Ley 2578 de 2026: Virgen de Chiquinquirá, también trasladable. */
const CHIQUINQUIRA: MonthDay = '07-09'
const CHIQUINQUIRA_SINCE = 2026

/**
 * Días respecto al domingo de Pascua: Jueves y Viernes Santo, Ascensión,
 * Corpus Christi y Sagrado Corazón (estos tres ya trasladados a lunes).
 */
const EASTER_OFFSETS = [-3, -2, 43, 64, 71]

/** Domingo de Pascua, algoritmo gregoriano de Meeus/Jones/Butcher. */
export function easterSunday(year: number): IsoDate {
  const a = year % 19
  const b = Math.floor(year / 100)
  const c = year % 100
  const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7
  const m = Math.floor((a + 11 * h + 22 * l) / 451)
  const n = h + l - 7 * m + 114
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${year}-${pad(Math.floor(n / 31))}-${pad((n % 31) + 1)}`
}

const nextMonday = (date: IsoDate): IsoDate => addDays(date, (8 - weekDay(date)) % 7)

export function holidaysOf(year: number): IsoDate[] {
  const movable = year >= CHIQUINQUIRA_SINCE ? [...MOVABLE, CHIQUINQUIRA] : MOVABLE
  const easter = easterSunday(year)
  const dates = [
    ...FIXED.map((day) => `${year}-${day}`),
    ...movable.map((day) => nextMonday(`${year}-${day}`)),
    ...EASTER_OFFSETS.map((offset) => addDays(easter, offset)),
  ]
  // Dos festivos pueden caer el mismo lunes.
  return [...new Set(dates)].sort()
}

export function holidaysBetween(firstYear: number, lastYear: number): ReadonlySet<IsoDate> {
  const dates = new Set<IsoDate>()
  for (let year = firstYear; year <= lastYear; year++) {
    for (const date of holidaysOf(year)) dates.add(date)
  }
  return dates
}
