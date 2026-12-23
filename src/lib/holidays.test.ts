import { describe, expect, it } from 'vitest'
import { easterSunday, holidaysOf } from './holidays'

const days = (year: number, list: string) => list.split(' ').map((day) => `${year}-${day}`)

describe('easterSunday', () => {
  it('coincide con fechas conocidas', () => {
    expect([2019, 2024, 2025, 2038].map(easterSunday)).toEqual(['2019-04-21', '2024-03-31', '2025-04-20', '2038-04-25'])
  })
})

describe('holidaysOf', () => {
  it.each([
    [2026, '01-01 01-12 03-23 04-02 04-03 05-01 05-18 06-08 06-15 06-29 07-13 07-20 08-07 08-17 10-12 11-02 11-16 12-08 12-25'],
    [2027, '01-01 01-11 03-22 03-25 03-26 05-01 05-10 05-31 06-07 07-05 07-12 07-20 08-07 08-16 10-18 11-01 11-15 12-08 12-25'],
    [2028, '01-01 01-10 03-20 04-13 04-14 05-01 05-29 06-19 06-26 07-03 07-10 07-20 08-07 08-21 10-16 11-06 11-13 12-08 12-25'],
  ])('calendario %i', (year, list) => {
    expect(holidaysOf(year)).toEqual(days(year, list))
  })

  it('no aplica el festivo de julio antes de 2026', () => {
    expect(holidaysOf(2025)).not.toContain('2025-07-14')
  })
})
