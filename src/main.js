import './style.css'
import { startRain } from './rain.js'

startRain(
  document.getElementById('rain'),
  document.getElementById('hero'),
  document.getElementById('hero-art'),
  document.getElementById('rain-toggle'),
)

// The footer duck squeaks when poked, like a rubber duck should.
let audio
document.getElementById('squeak').addEventListener('click', (e) => {
  audio ??= new AudioContext()
  audio.resume()
  const at = audio.currentTime
  const tone = audio.createOscillator()
  const gain = audio.createGain()
  tone.type = 'triangle'
  tone.frequency.setValueAtTime(620, at)
  tone.frequency.exponentialRampToValueAtTime(1350, at + 0.07)
  tone.frequency.exponentialRampToValueAtTime(760, at + 0.2)
  gain.gain.setValueAtTime(0.0001, at)
  gain.gain.exponentialRampToValueAtTime(0.16, at + 0.02)
  gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.24)
  tone.connect(gain).connect(audio.destination)
  tone.start(at)
  tone.stop(at + 0.25)
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    e.currentTarget.animate(
      [{ transform: 'scale(1)' }, { transform: 'scale(1.14, .8)' }, { transform: 'scale(.94, 1.1)' }, { transform: 'scale(1)' }],
      { duration: 320, easing: 'ease-out' },
    )
  }
})
