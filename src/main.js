import './style.css'
import { formatters } from './age.js'

const timerElement = document.querySelector('#age-timer')
let currentMode = 0

function updateTimer() {
  timerElement.textContent = formatters[currentMode](new Date())
}

timerElement.addEventListener('click', () => {
  currentMode = (currentMode + 1) % formatters.length
  updateTimer()
})

updateTimer()
setInterval(updateTimer, 1000)
