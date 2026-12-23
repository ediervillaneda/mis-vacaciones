import type { Vacation } from './vacation'

export function toCsv(vacations: readonly Vacation[]): string {
  const header = 'start_date,end_date,business_days,calendar_days,last_working_day,return_to_work'
  const rows = vacations.map((v) =>
    [v.start, v.end, v.businessDays, v.calendarDays, v.lastWorkingDay, v.returnDay].join(','),
  )
  return [header, ...rows].join('\n') + '\n'
}
