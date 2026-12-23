import { describe, expect, it } from 'vitest'
import { holidaysBetween } from './holidays'
import { isBusinessDay, rank, simulate } from './vacation'

const holidays = holidaysBetween(2026, 2029)
const none = new Set<string>()

describe('isBusinessDay', () => {
  it('excluye fines de semana y festivos', () => {
    expect(isBusinessDay('2027-01-09', holidays)).toBe(false)
    expect(isBusinessDay('2027-01-11', holidays)).toBe(false)
    expect(isBusinessDay('2027-01-12', holidays)).toBe(true)
  })
})

describe('simulate', () => {
  it('cuenta los fines de semana pegados al descanso', () => {
    const v = simulate('2027-02-01', 5, none)
    expect(v).toMatchObject({ start: '2027-02-01', end: '2027-02-05', freeFrom: '2027-01-30', freeTo: '2027-02-07' })
    expect(v.calendarDays).toBe(9)
    expect(v.lastWorkingDay).toBe('2027-01-29')
    expect(v.returnDay).toBe('2027-02-08')
  })

  it('no gasta días en festivos de Semana Santa', () => {
    const v = simulate('2027-03-23', 3, holidays)
    expect(v).toMatchObject({ end: '2027-03-29', freeFrom: '2027-03-20', freeTo: '2027-03-29' })
  })

  it('empieza el siguiente hábil si la fecha no lo es', () => {
    expect(simulate('2027-01-09', 1, holidays).start).toBe('2027-01-12')
  })

  it('rechaza cantidades inválidas', () => {
    expect(() => simulate('2027-02-01', 0, none)).toThrow(RangeError)
    expect(() => simulate('2027-02-01', 1.5, none)).toThrow(RangeError)
  })
})

describe('rank', () => {
  const top = rank('2026-12-23', 2027, 15, holidays)

  it('devuelve 10 fechas futuras ordenadas por descanso', () => {
    expect(top).toHaveLength(10)
    expect(top.every((v) => v.start >= '2026-12-23')).toBe(true)
    const days = top.map((v) => v.calendarDays)
    expect(days).toEqual([...days].sort((a, b) => b - a))
  })

  it('no pasa del último año pedido', () => {
    const results = rank('2027-12-01', 2027, 5, holidays, 100)
    expect(results.every((v) => v.end <= '2027-12-31')).toBe(true)
    // Vale terminar el 31 aunque el regreso ya sea en enero.
    expect(results.some((v) => v.end === '2027-12-31' && v.returnDay > '2027-12-31')).toBe(true)
  })
})
