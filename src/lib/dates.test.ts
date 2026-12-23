import { describe, expect, it } from 'vitest'
import { today } from './dates'

describe('today', () => {
  it('usa la fecha local, también cerca de medianoche', () => {
    expect(today(new Date(2027, 0, 5, 0, 1))).toBe('2027-01-05')
    expect(today(new Date(2027, 0, 5, 23, 59))).toBe('2027-01-05')
  })
})
