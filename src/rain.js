// Rain for the hero. The pointer carries an umbrella: drops that hit it splash and slide off.
const COLORS = ['#7a3ff2', '#5a55fa', '#3f6bff', '#8f9bff']
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const finePointer = matchMedia('(pointer: fine)')

// Top edge of the painted umbrella, in pixels of the 1536 x 1024 hero art.
const ART = { w: 1536, h: 1024 }
const CANOPY = [[860, 275], [950, 170], [1080, 95], [1240, 53], [1347, 45], [1440, 130], [1505, 230], [1528, 340]]

export function startRain(canvas, hero, art, button) {
  const ctx = canvas.getContext('2d')
  const R = 74
  let w = 0, h = 0, drops = [], splashes = [], frame = 0, last = 0
  let visible = true
  let paused = reduced.matches
  let canopy = []
  const pointer = { x: 0, y: 0, on: false }

  const spawn = (anywhere) => {
    const depth = Math.random()
    return {
      x: Math.random() * (w + 200),
      y: anywhere ? Math.random() * h : -40 - Math.random() * 120,
      len: 12 + depth * 26,
      width: 1 + depth * 2.4,
      speed: 520 + depth * 620,
      color: COLORS[(Math.random() * COLORS.length) | 0],
      alpha: 0.3 + depth * 0.6,
    }
  }

  // Where the painted umbrella sits on screen; the art is object-cover, pinned right and top.
  function placeCanopy() {
    const scale = Math.max(art.clientWidth / ART.w, art.clientHeight / ART.h)
    const left = art.clientWidth - ART.w * scale
    canopy = CANOPY.map(([x, y]) => [left + x * scale, y * scale])
  }

  function canopyY(x) {
    for (let i = 1; i < canopy.length; i++) {
      const [x0, y0] = canopy[i - 1]
      const [x1, y1] = canopy[i]
      if (x >= x0 && x <= x1) return y0 + ((x - x0) / (x1 - x0)) * (y1 - y0)
    }
    return Infinity
  }

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2)
    w = hero.clientWidth
    h = hero.clientHeight
    canvas.width = w * dpr
    canvas.height = h * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    placeCanopy()
    drops = Array.from({ length: Math.min(230, Math.round((w * h) / 6500)) }, () => spawn(true))
      .filter((d) => d.y < canopyY(d.x))
    draw()
  }

  function splash(x, y) {
    if (splashes.length > 90) return
    for (let i = 0; i < 3; i++) {
      splashes.push({ x, y, vx: (Math.random() - 0.5) * 190, vy: -60 - Math.random() * 120, life: 0.35 })
    }
  }

  function step(dt) {
    for (const d of drops) {
      d.y += d.speed * dt
      d.x -= d.speed * 0.16 * dt
      const roof = canopyY(d.x)
      if (d.y > roof) {
        // Only drops that land on the canopy splash; ones drifting in underneath just stop.
        if (d.y - roof < 60) splash(d.x, roof)
        Object.assign(d, spawn(false))
        continue
      }
      if (pointer.on) {
        const dx = d.x - pointer.x
        const dy = d.y - pointer.y
        if (dy < 0 && dx * dx + dy * dy < R * R) {
          splash(d.x, d.y)
          Object.assign(d, spawn(false))
          continue
        }
      }
      if (d.y - d.len > h) {
        if (Math.random() < 0.4) splash(d.x, h - 4)
        Object.assign(d, spawn(false))
      }
    }
    for (const s of splashes) {
      s.life -= dt
      s.vy += 520 * dt
      s.x += s.vx * dt
      s.y += s.vy * dt
    }
    splashes = splashes.filter((s) => s.life > 0)
  }

  function umbrella() {
    const { x, y } = pointer
    ctx.globalAlpha = 1
    ctx.strokeStyle = '#a81648'
    ctx.lineWidth = 5
    ctx.beginPath()
    ctx.moveTo(x, y - R + 4)
    ctx.lineTo(x, y + 26)
    ctx.arc(x + 9, y + 26, 9, Math.PI, 0, true)
    ctx.stroke()
    ctx.fillStyle = '#ee2560'
    ctx.beginPath()
    ctx.arc(x, y, R, Math.PI, 0)
    const s = (R * 2) / 3
    for (let i = 0; i < 3; i++) ctx.arc(x + R - s * (i + 0.5), y, s / 2, 0, Math.PI, true)
    ctx.fill()
  }

  function draw() {
    ctx.clearRect(0, 0, w, h)
    ctx.lineCap = 'round'
    for (const d of drops) {
      ctx.globalAlpha = d.alpha
      ctx.strokeStyle = d.color
      ctx.lineWidth = d.width
      ctx.beginPath()
      ctx.moveTo(d.x, d.y)
      ctx.lineTo(d.x + d.len * 0.16, d.y - d.len)
      ctx.stroke()
    }
    ctx.fillStyle = '#8f9bff'
    for (const s of splashes) {
      ctx.globalAlpha = Math.max(0, s.life / 0.35)
      ctx.beginPath()
      ctx.arc(s.x, s.y, 2, 0, 7)
      ctx.fill()
    }
    if (pointer.on) umbrella()
    ctx.globalAlpha = 1
  }

  function tick(now) {
    step(Math.max(0, Math.min(0.04, (now - last) / 1000)))
    last = now
    draw()
    frame = requestAnimationFrame(tick)
  }

  function sync() {
    cancelAnimationFrame(frame)
    if (visible && !paused && !document.hidden) {
      last = performance.now()
      frame = requestAnimationFrame(tick)
    }
    button.querySelector('span').textContent = paused ? 'Start the rain' : 'Pause the rain'
  }

  hero.addEventListener('pointermove', (e) => {
    if (!finePointer.matches || paused) return
    const box = hero.getBoundingClientRect()
    pointer.x = e.clientX - box.left
    pointer.y = e.clientY - box.top
    // Fold the umbrella over links and buttons so it never covers what is being clicked.
    pointer.on = !e.target.closest('a, button')
  })
  hero.addEventListener('pointerleave', () => { pointer.on = false })
  button.addEventListener('click', () => {
    paused = !paused
    document.documentElement.classList.toggle('sea-still', paused)
    pointer.on = false
    sync()
    draw()
  })
  document.addEventListener('visibilitychange', sync)
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync() }).observe(hero)
  new ResizeObserver(resize).observe(hero)
}
