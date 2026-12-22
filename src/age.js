import {
  add,
  differenceInDays,
  differenceInWeeks,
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

export const formatters = [full, weeksAndDays, days]
