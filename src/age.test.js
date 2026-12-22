import { afterAll, describe, expect, test } from 'bun:test'
import { formatters, yearProgress } from './age.js'

const originalTZ = process.env.TZ
afterAll(() => {
  process.env.TZ = originalTZ ?? 'UTC'
})

const cases = [
  [
    'first birthday',
    '2026-12-15T20:21:00-08:00',
    ['1 year, 0 hours, 0 minutes, 0 seconds', '52 weeks and 1 day', '365 days'],
  ],
  [
    'a second before a full day',
    '2026-12-22T20:20:59-08:00',
    ['1 year, 6 days, 23 hours, 59 minutes, 59 seconds', '53 weeks', '371 days'],
  ],
  [
    'zero hours, minutes and seconds stay visible',
    '2026-12-22T20:21:00-08:00',
    ['1 year, 7 days, 0 hours, 0 minutes, 0 seconds', '53 weeks and 1 day', '372 days'],
  ],
  [
    'during daylight saving time',
    '2026-07-15T20:30:00-07:00',
    ['7 months, 0 hours, 9 minutes, 0 seconds', '30 weeks and 2 days', '212 days'],
  ],
  [
    'just after clocks go forward',
    '2026-03-08T20:21:00-07:00',
    ['2 months, 21 days, 0 hours, 0 minutes, 0 seconds', '11 weeks and 6 days', '83 days'],
  ],
]

for (const zone of ['America/Los_Angeles', 'Europe/London', 'Asia/Tokyo']) {
  describe(`viewer in ${zone}`, () => {
    test.each(cases)('%s', (_name, now, expected) => {
      process.env.TZ = zone
      expect(new Intl.DateTimeFormat().resolvedOptions().timeZone).toBe(zone)
      expect(formatters.map((format) => format(new Date(now)))).toEqual(expected)
    })
  })
}

describe('yearProgress', () => {
  test.each([
    ['a week after turning 1', '2026-12-22T12:00:00-08:00', 2, 358, false],
    ['the day before', '2026-12-14T23:59:59-08:00', 1, 1, false],
    ['birthday morning, before the birth time', '2026-12-15T00:00:00-08:00', 1, 0, true],
    ['the birth time', '2026-12-15T20:21:00-08:00', 2, 365, true],
    ['the end of the birthday', '2026-12-15T23:59:59-08:00', 2, 365, true],
    ['the day after', '2026-12-16T00:00:00-08:00', 2, 364, false],
  ])('%s', (_name, now, nextAge, daysLeft, isBirthday) => {
    expect(yearProgress(new Date(now))).toMatchObject({ nextAge, daysLeft, isBirthday })
  })

  test('fraction runs from 0 to 1 and resets at the birth time', () => {
    expect(yearProgress(new Date('2026-12-15T20:20:59-08:00')).fraction).toBeCloseTo(1, 6)
    expect(yearProgress(new Date('2026-12-15T20:21:00-08:00')).fraction).toBe(0)
  })
})
