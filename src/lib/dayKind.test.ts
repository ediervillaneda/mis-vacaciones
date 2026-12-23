import { describe, expect, it } from 'vitest'
import { dayKind } from './dayKind'
import { holidaysBetween } from './holidays'
import { simulate } from './vacation'

describe('dayKind', () => {
  // Semana Santa 2027: festivos jueves 25 y viernes 26 de marzo.
  const holidays = holidaysBetween(2027, 2027)
  const vacation = simulate('2027-03-23', 3, holidays)
  const kind = (day: string) => dayKind(day, vacation, holidays)

  it('marca como gastado solo el día hábil', () => {
    expect(kind('2027-03-23')).toEqual({ free: true, spent: true, red: false })
  })

  it('no gasta sábados ni festivos dentro del descanso', () => {
    expect(kind('2027-03-25')).toEqual({ free: true, spent: false, red: true })
    expect(kind('2027-03-27')).toEqual({ free: true, spent: false, red: false })
    expect(kind('2027-03-28')).toEqual({ free: true, spent: false, red: true })
  })

  it('no marca días fuera del descanso', () => {
    expect(kind('2027-03-30')).toEqual({ free: false, spent: false, red: false })
  })
})
