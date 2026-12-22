import {
  add,
  differenceInCalendarDays,
  differenceInDays,
  differenceInWeeks,
  differenceInYears,
  formatDuration,
  intervalToDuration,
} from 'date-fns'
import { tz } from '@date-fns/tz'

export const birthDate = new Date('2025-12-15T20:21:00-08:00')

// Calendar math happens where Ezra was born, so every viewer sees the same age.
const options = { in: tz('America/Los_Angeles') }

function full(now) {
  // intervalToDuration leaves out zero units. Keep the clock units so the text
  // doesn't jump when one of them hits zero.
  const duration = {
    hours: 0,
    minutes: 0,
    seconds: 0,
    ...intervalToDuration({ start: birthDate, end: now }, options),
  }
  return formatDuration(duration, { zero: true, delimiter: ', ' })
}

function weeksAndDays(now) {
  const weeks = differenceInWeeks(now, birthDate, options)
  const lastFullWeek = add(birthDate, { weeks }, options)
  const days = differenceInDays(now, lastFullWeek, options)
  return formatDuration({ weeks, days }, { delimiter: ' and ' })
}

function days(now) {
  return formatDuration({ days: differenceInDays(now, birthDate, options) })
}

// How far Ezra is from one birthday to the next. The age changes at the birth
// time, but the birthday itself lasts the whole calendar day.
export function yearProgress(now) {
  const age = differenceInYears(now, birthDate, options)
  const last = add(birthDate, { years: age }, options)
  const next = add(birthDate, { years: age + 1 }, options)
  const daysLeft = differenceInCalendarDays(next, now, options)
  return {
    nextAge: age + 1,
    daysLeft,
    fraction: (now - last) / (next - last),
    isBirthday: daysLeft === 0 || differenceInCalendarDays(now, last, options) === 0,
  }
}

export const formatters = [full, weeksAndDays, days]
