import { addDays, diffDays, weekDay, yearOf, type IsoDate } from './dates'

export interface Vacation {
  /** Primer y último día hábil gastado */
  start: IsoDate
  end: IsoDate
  /** Descanso real: incluye fines de semana y festivos pegados antes y después */
  freeFrom: IsoDate
  freeTo: IsoDate
  businessDays: number
  calendarDays: number
  lastWorkingDay: IsoDate
  returnDay: IsoDate
}

export const isBusinessDay = (date: IsoDate, holidays: ReadonlySet<IsoDate>): boolean => {
  const day = weekDay(date)
  return day !== 0 && day !== 6 && !holidays.has(date)
}

function seek(date: IsoDate, step: 1 | -1, holidays: ReadonlySet<IsoDate>): IsoDate {
  let current = date
  while (!isBusinessDay(current, holidays)) current = addDays(current, step)
  return current
}

/** Si `from` no es hábil, las vacaciones empiezan el siguiente día hábil. */
export function simulate(from: IsoDate, businessDays: number, holidays: ReadonlySet<IsoDate>): Vacation {
  if (!Number.isInteger(businessDays) || businessDays < 1) {
    throw new RangeError('Los días hábiles deben ser un entero mayor que cero.')
  }

  const start = seek(from, 1, holidays)
  let end = start
  for (let used = 1; used < businessDays; used++) {
    end = seek(addDays(end, 1), 1, holidays)
  }

  const lastWorkingDay = seek(addDays(start, -1), -1, holidays)
  const returnDay = seek(addDays(end, 1), 1, holidays)
  const freeFrom = addDays(lastWorkingDay, 1)
  const freeTo = addDays(returnDay, -1)

  return {
    start,
    end,
    freeFrom,
    freeTo,
    businessDays,
    calendarDays: diffDays(freeFrom, freeTo) + 1,
    lastWorkingDay,
    returnDay,
  }
}

/**
 * Mejores fechas desde `from`. El último día de vacaciones no pasa del
 * 31 de diciembre de `lastYear`; el descanso pegado sí puede pasar.
 */
export function rank(
  from: IsoDate,
  lastYear: number,
  businessDays: number,
  holidays: ReadonlySet<IsoDate>,
  limit = 10,
): Vacation[] {
  const results: Vacation[] = []
  for (let date = from; yearOf(date) <= lastYear; date = addDays(date, 1)) {
    if (!isBusinessDay(date, holidays)) continue
    const vacation = simulate(date, businessDays, holidays)
    if (yearOf(vacation.end) > lastYear) break
    results.push(vacation)
  }
  return results
    .sort((a, b) => b.calendarDays - a.calendarDays || a.start.localeCompare(b.start))
    .slice(0, limit)
}
