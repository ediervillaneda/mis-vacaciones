import { describe, expect, it } from 'vitest'
import { toCsv } from './csv'
import { simulate } from './vacation'

describe('toCsv', () => {
  it('escribe el encabezado y una fila por opción', () => {
    const vacation = simulate('2027-02-01', 5, new Set())
    expect(toCsv([vacation])).toBe(
      'start_date,end_date,business_days,calendar_days,last_working_day,return_to_work\n' +
        '2027-02-01,2027-02-05,5,9,2027-01-29,2027-02-08\n',
    )
  })
})
