import { formatters, yearProgress } from './age.js'
import { confetti } from './confetti.js'

const headingElement = document.querySelector('h1')
const timerElement = document.querySelector('#age-timer')
const progressElement = document.querySelector('#year-progress')
const countdownElement = document.querySelector('#countdown')

const greeting = headingElement.textContent
let currentMode = loadMode()
let currentMinute
let wasBirthday = false
let timeout

// Storage can be blocked, in which case the choice just isn't remembered.
function loadMode() {
  try {
    const mode = Number(localStorage.getItem('format'))
    return formatters[mode] ? mode : 0
  } catch {
    return 0
  }
}

function saveMode() {
  try {
    localStorage.setItem('format', currentMode)
  } catch {}
}

function updateTimer(now) {
  // Keep each number on the same line as its unit.
  const text = formatters[currentMode](now).replace(/(\d) /g, '$1\u00a0')
  // Weeks and days rarely change, so don't touch the DOM every second.
  if (timerElement.textContent !== text) timerElement.textContent = text
}

function updateYear(now) {
  const { nextAge, daysLeft, fraction, isBirthday } = yearProgress(now)
  progressElement.value = fraction
  countdownElement.textContent = daysLeft
    ? `${daysLeft} ${daysLeft === 1 ? 'day' : 'days'} until I'm ${nextAge}`
    : `I turn ${nextAge} today!`

  if (isBirthday !== wasBirthday) {
    wasBirthday = isBirthday
    headingElement.textContent = isBirthday ? "It's my birthday!" : greeting
    if (isBirthday) confetti()
  }
}

function tick() {
  const now = new Date()
  updateTimer(now)

  // Midnight and the birth time both fall on a whole minute.
  const minute = Math.floor(now / 60_000)
  if (minute !== currentMinute) {
    currentMinute = minute
    updateYear(now)
  }

  // Aim for the next whole second so delays never add up.
  timeout = setTimeout(tick, 1000 - (Date.now() % 1000))
}

document.querySelector('button').addEventListener('click', () => {
  currentMode = (currentMode + 1) % formatters.length
  updateTimer(new Date())
  saveMode()
})

// Do no work in a background tab, and catch up as soon as it's visible.
document.addEventListener('visibilitychange', () => {
  clearTimeout(timeout)
  if (!document.hidden) tick()
})

tick()
