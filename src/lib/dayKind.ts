import { weekDay, type IsoDate } from './dates'
import { isBusinessDay, type Vacation } from './vacation'

/** Clases CSS de un día respecto a unas vacaciones. */
export function dayKind(day: IsoDate, vacation: Vacation, holidays: ReadonlySet<IsoDate>) {
  const free = day >= vacation.freeFrom && day <= vacation.freeTo
  return {
    free,
    spent: day >= vacation.start && day <= vacation.end && isBusinessDay(day, holidays),
    red: weekDay(day) === 0 || holidays.has(day),
  }
}
