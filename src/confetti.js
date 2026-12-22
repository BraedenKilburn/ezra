const PIECES = 60

// Only transforms are animated, so the browser can run this off the main thread.
export function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return

  const { random } = Math
  for (let i = 0; i < PIECES; i++) {
    const piece = document.createElement('i')
    piece.className = 'confetti'
    piece.style.left = `${random() * 100}vw`
    piece.style.background = `hsl(${random() * 360} 90% 60%)`
    document.body.append(piece)
    piece.animate(
      { transform: ['none', `translate(${random() * 20 - 10}vw, 110vh) rotate(${random() * 4}turn)`] },
      { duration: 2500 + random() * 2500, delay: random() * 1000, easing: 'ease-in' },
    ).onfinish = () => piece.remove()
  }
}
