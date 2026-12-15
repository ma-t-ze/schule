<script setup>
import { computed, onMounted, onBeforeUnmount, ref } from 'vue'
import WeihnachtskreaturTeil from './WeihnachtskreaturTeil.vue'
// posterOnly: nur das Plakat zeigen (z. B. als interaktive Demo im Unterrichtsbaukasten)
defineProps({ posterOnly: { type: Boolean, default: false } })
const poster = ref(null)
const cordPath = ref(null)
const cordBall = ref(null)
const goldRain = ref(null)
const puppetDelay = `-${(document.timeline.currentTime || 0) % 3600}ms`
const library = ref({ kopf: [], koerper: [], beine: [] })
const picks = ref({ kopf: 0, koerper: 0, beine: 0 })
const automatic = ref(true)
const movements = ref({ kopf: 'wackeln', koerper: 'pulsieren', beine: 'schweben' })
// Anzahl der gezeichneten Kreaturen (vierte und fünfte Figur aus Figma)
const creatureCount = 2
const labels = { kopf: 'Kopf', koerper: 'Körper', beine: 'Beine' }
const artists = [['Diana', 'Agkho'], ['Yelyzaveta', 'Marakhovska']]
// Regel: Figurteile mit transparentem oder weißem Hintergrund erhalten automatisch
// eine einheitliche Hintergrundfarbe pro Figur (Reihenfolge = Nummer der Figur).
// Farben nach Kontrast gewählt: dunkle Figuren (Diana: Braun, Rot) auf Hell,
// helle Figuren (Wichtel: weißes Fell, helle Ohren) auf Dunkel. Weitere Figuren wechseln hell/dunkel.
const figureColors = ['#d9ecf7', '#24124a', '#f6e7c8', '#123d33', '#f2dce6', '#3a1f14']
const figureColor = index => figureColors[index % figureColors.length]
// Farbflächen hinter den Figuren: false = Hintergrund bleibt immer transparent (Goldregen auf Weiß)
const showBackdrops = false
// Namensfarbe passend zur Helligkeit des Hintergrunds (schwarze Schrift auf Hell, weiße auf Dunkel)
function textColor(hex) {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.3 ? '#000' : '#fff'
}
const pieces = computed(() => Object.keys(labels).map(key => {
  const uploaded = library.value[key]
  const item = uploaded[picks.value[key] % Math.max(uploaded.length, 1)]
  // Gezeichnete SVG-Figuren sind immer transparent; hochgeladene Bilder werden beim Hinzufügen geprüft.
  const needsBackdrop = showBackdrops && (!item || item.background !== 'opaque')
  return { key, label: labels[key], uploaded: uploaded.length > 0, url: item?.url || '', animated: item?.animated || false, position: picks.value[key], backdrop: needsBackdrop ? figureColor(picks.value[key]) : null }
}))
// Kopf-Fläche reicht bis zum oberen, Beine-Fläche bis zum unteren Plakatrand:
// Titel bzw. Fußzeile und Zugleine übernehmen die passende Schriftfarbe
const edgeColors = computed(() => {
  const head = pieces.value.find(piece => piece.key === 'kopf')?.backdrop
  const legs = pieces.value.find(piece => piece.key === 'beine')?.backdrop
  return { '--title-color': head ? textColor(head) : '#000', '--footer-color': legs ? textColor(legs) : '#000' }
})
let timer
let reducedMotion = false
// Ablauf: ganze Figur (5 s) → Kopf bleibt, Körper und Beine gemischt (10 s) → nächste ganze Figur
let figureIndex = 0
let showsWholeFigure = true
const partCount = key => library.value[key].length || creatureCount
function showWholeFigure(index) {
  const next = {}
  for (const key of Object.keys(labels)) next[key] = index % partCount(key)
  picks.value = next
}
function mixBodyAndLegs() {
  const whole = picks.value
  const canChange = ['koerper', 'beine'].some(key => partCount(key) > 1)
  let next
  do {
    next = { kopf: whole.kopf }
    for (const key of ['koerper', 'beine']) next[key] = Math.floor(Math.random() * partCount(key))
  } while (canChange && next.koerper === whole.koerper && next.beine === whole.beine)
  picks.value = next
}
// Anzeigedauer: ganze Figur 5 s, Mix-and-Match-Ansicht 10 s
function scheduleNext() {
  timer = setTimeout(() => {
    if (automatic.value) advance()
    scheduleNext()
  }, showsWholeFigure ? 5000 : 10000)
}
function advance() {
  if (showsWholeFigure) mixBodyAndLegs()
  else {
    figureIndex = (figureIndex + 1) % Math.max(...Object.keys(labels).map(partCount))
    showWholeFigure(figureIndex)
  }
  showsWholeFigure = !showsWholeFigure
  // Konfetti-Schwall genau beim Einrasten (die Teile sitzen nach ca. 0,7 s)
  clearTimeout(burstTimer)
  burstTimer = setTimeout(() => burstGoldRain(), 700)
}
// Prüft den Bildrand: überwiegend transparent → 'transparent', überwiegend weiß → 'white', sonst 'opaque'.
// Bei weißem Hintergrund (außer GIF) wird das Weiß, das den Rand berührt, transparent gemacht.
async function prepareImage(file) {
  const url = URL.createObjectURL(file)
  const animated = file.type === 'image/gif'
  const image = new Image()
  image.src = url
  try { await image.decode() } catch { return { name: file.name, url, animated, background: 'opaque' } }
  const scale = Math.min(1, 2400 / Math.max(image.naturalWidth, image.naturalHeight))
  const width = Math.max(1, Math.round(image.naturalWidth * scale))
  const height = Math.max(1, Math.round(image.naturalHeight * scale))
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d', { willReadFrequently: true })
  context.drawImage(image, 0, 0, width, height)
  const data = context.getImageData(0, 0, width, height)
  const pixels = data.data
  const isClear = index => pixels[index * 4 + 3] < 16
  const isWhite = index => pixels[index * 4 + 3] >= 16 && pixels[index * 4] > 235 && pixels[index * 4 + 1] > 235 && pixels[index * 4 + 2] > 235
  const edge = []
  for (let x = 0; x < width; x++) edge.push(x, (height - 1) * width + x)
  for (let y = 1; y < height - 1; y++) edge.push(y * width, y * width + width - 1)
  const clear = edge.filter(isClear).length
  const white = edge.filter(isWhite).length
  if (clear >= edge.length / 2) return { name: file.name, url, animated, background: 'transparent' }
  if (clear + white < edge.length / 2) return { name: file.name, url, animated, background: 'opaque' }
  if (animated) return { name: file.name, url, animated, background: 'white' }
  // Flutfüllung vom Rand aus: nur zusammenhängendes Weiß wird entfernt, weiße Flächen in der Figur bleiben.
  const visited = new Uint8Array(width * height)
  const stack = edge.filter(index => isWhite(index) || isClear(index))
  while (stack.length) {
    const index = stack.pop()
    if (visited[index]) continue
    visited[index] = 1
    pixels[index * 4 + 3] = 0
    const x = index % width
    for (const next of [x > 0 ? index - 1 : -1, x < width - 1 ? index + 1 : -1, index - width, index + width]) {
      if (next >= 0 && next < visited.length && !visited[next] && (isWhite(next) || isClear(next))) stack.push(next)
    }
  }
  context.putImageData(data, 0, 0)
  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'))
  if (!blob) return { name: file.name, url, animated, background: 'white' }
  URL.revokeObjectURL(url)
  return { name: file.name, url: URL.createObjectURL(blob), animated, background: 'white' }
}
async function addFiles(key, event) {
  const files = [...event.target.files].filter(file => ['image/png', 'image/webp', 'image/gif'].includes(file.type))
  event.target.value = ''
  const items = await Promise.all(files.map(prepareImage))
  library.value[key] = [...library.value[key], ...items]
  if (items.length) { figureIndex = 0; showsWholeFigure = true; showWholeFigure(0) }
}
function resetFiles() {
  for (const list of Object.values(library.value)) for (const item of list) URL.revokeObjectURL(item.url)
  library.value = { kopf: [], koerper: [], beine: [] }
  figureIndex = 0
  showsWholeFigure = true
  picks.value = { kopf: 0, koerper: 0, beine: 0 }
}
async function fullscreen() {
  if (document.fullscreenElement === poster.value) await document.exitFullscreen()
  else if (poster.value?.requestFullscreen) await poster.value.requestFullscreen()
}
onMounted(() => { requestAnimationFrame(() => { poster.value?.getAnimations({ subtree: true }).filter(animation => animation.animationName?.startsWith('pull-cord')).forEach(animation => { animation.startTime = 0 }) }); reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches; if (reducedMotion) automatic.value = false; scheduleNext() })
// Goldregen: fallende, sich drehende Goldplättchen und funkelnde Glitzerpunkte auf einer Canvas-Ebene
let rainFrame = 0
let burstGoldRain = () => {}
let burstTimer
let rainResize
// Konfetti testweise ausgeschaltet: auf true setzen, um es wieder anzuzeigen
const showConfetti = false
function startGoldRain() {
  const canvas = goldRain.value
  if (!canvas || !showConfetti) return
  const context = canvas.getContext('2d')
  const golds = ['#f3c94f', '#e0a82e', '#c98b1c', '#f7dc7a', '#b8860b']
  let width = 0
  let height = 0
  let flakes = []
  // Tempo des Konfettis: 1 = ursprünglich, kleiner = langsamer (fallen, treiben, schaukeln, drehen)
  const slow = 0.2
  const makeFlake = (anywhere) => {
    const size = (0.4 + Math.random() * 0.9) * width / 110
    return {
      x: Math.random() * width,
      y: anywhere ? Math.random() * height : -size * 3,
      size,
      speed: (0.35 + Math.random() * 0.65) * height / 1500 * slow,
      drift: (Math.random() - 0.5) * width / 900 * slow,
      sway: Math.random() * Math.PI * 2,
      spin: Math.random() * Math.PI * 2,
      spinSpeed: (0.02 + Math.random() * 0.06) * slow,
      color: golds[Math.floor(Math.random() * golds.length)],
      round: Math.random() < 0.35,
      twinkle: Math.random() < 0.18
    }
  }
  const resize = () => {
    const ratio = window.devicePixelRatio || 1
    width = canvas.clientWidth
    height = canvas.clientHeight
    canvas.width = Math.round(width * ratio)
    canvas.height = Math.round(height * ratio)
    context.setTransform(ratio, 0, 0, ratio, 0, 0)
    const count = Math.round(width * height / 3500)
    flakes = Array.from({ length: count }, () => makeFlake(true))
  }
  const draw = (time) => {
    context.clearRect(0, 0, width, height)
    for (const flake of flakes) {
      const turn = Math.cos(flake.spin)
      context.save()
      context.translate(flake.x + Math.sin(flake.sway) * flake.size * 1.5, flake.y)
      context.rotate(flake.sway * 0.6)
      if (flake.twinkle) {
        // Funkeln: kleiner Stern, der auf- und abblendet
        const glow = 0.45 + 0.55 * Math.abs(Math.sin(time / 260 * slow + flake.spin * 3))
        context.globalAlpha = glow
        context.fillStyle = '#e8b631'
        context.beginPath()
        const s = flake.size * 1.4
        context.moveTo(0, -s); context.quadraticCurveTo(0, 0, s, 0); context.quadraticCurveTo(0, 0, 0, s)
        context.quadraticCurveTo(0, 0, -s, 0); context.quadraticCurveTo(0, 0, 0, -s)
        context.fill()
      } else {
        // Plättchen: Drehung um die eigene Achse lässt es schmal/breit und hell/dunkel wirken
        context.globalAlpha = 0.9
        context.fillStyle = turn > 0 ? flake.color : '#a8740f'
        context.scale(1, Math.max(0.15, Math.abs(turn)))
        context.beginPath()
        if (flake.round) context.arc(0, 0, flake.size * 0.6, 0, Math.PI * 2)
        else context.rect(-flake.size * 0.5, -flake.size * 0.8, flake.size, flake.size * 1.6)
        context.fill()
      }
      context.restore()
      if (!reducedMotion) {
        flake.y += flake.speed
        flake.x += flake.drift
        flake.sway += 0.02 * slow
        flake.spin += flake.spinSpeed
        if (flake.y > height + flake.size * 3) { if (flake.extra) flake.done = true; else Object.assign(flake, makeFlake(false)) }
        if (flake.x < -20) flake.x = width + 10
        if (flake.x > width + 20) flake.x = -10
      }
    }
    if (flakes.some(flake => flake.done)) flakes = flakes.filter(flake => !flake.done)
    if (!reducedMotion) rainFrame = requestAnimationFrame(draw)
  }
  // Konfetti-Stoß beim Einrasten: dichter Schwall von oben, der schneller fällt und danach verschwindet
  burstGoldRain = () => {
    if (reducedMotion) return
    // Schwall von oben wie zuvor (etwas größer, 2,4- bis 3,6-mal so schnell), jetzt 660 statt 110 Teile
    for (let i = 0; i < 660; i++) {
      const flake = makeFlake(false)
      flake.y = -Math.random() * height * 0.35 - flake.size * 3
      flake.speed *= 2.4 + Math.random() * 1.2
      flake.size *= 1.15
      flake.extra = true
      flakes.push(flake)
    }
  }
  resize()
  rainResize = new ResizeObserver(() => { resize(); if (reducedMotion) draw(0) })
  rainResize.observe(canvas)
  rainFrame = requestAnimationFrame(draw)
}
// Zugleine mit Seil-Physik (Verlet-Kette): Glieder sind nur gegen Dehnen steif, nicht gegen Stauchen,
// deshalb ist die Leine beim Ziehen straff und wird nach dem Loslassen schlaff.
// Ablauf im 3,6-s-Takt der Figuren: Hand zieht die Kugel nach unten (0–14 %), hält kurz (bis 18 %),
// lässt los; die Figur holt die Leine ruckartig ein, die Kugel fetzt nach oben, fällt zurück und pendelt aus.
// Einheiten = cqw (viewBox der Leine); Phase aus der Dokument-Zeitachse, damit Leine und Figuren gleichzeitig laufen.
let cordFrame = 0
const cubicEase = (x1, y1, x2, y2) => (t) => {
  let u = t
  for (let i = 0; i < 6; i++) {
    const x = 3 * x1 * u * (1 - u) ** 2 + 3 * x2 * u ** 2 * (1 - u) + u ** 3 - t
    const dx = 3 * x1 * (1 - u) ** 2 + 6 * (x2 - x1) * u * (1 - u) + 3 * (1 - x2) * u ** 2
    if (Math.abs(dx) < 1e-6) break
    u = Math.min(1, Math.max(0, u - x / dx))
  }
  return 3 * y1 * u * (1 - u) ** 2 + 3 * y2 * u ** 2 * (1 - u) + u ** 3
}
const pullEase = cubicEase(.55, 0, .3, 1)
const rope = {
  links: 22,          // Anzahl Glieder
  restLength: 34.2,   // Länge in Ruhe
  pullDepth: 8.5,     // so weit zieht die Hand nach unten
  retract: 0.2,       // Sekunden, in denen die Figur die Leine einholt (kürzer = heftiger)
  gravity: 340,       // Schwerkraft in cqw/s²
  damping: 0.992,     // Luftwiderstand pro Teilschritt (kleiner = schneller ruhig)
  ballWeight: 0.3,    // Beweglichkeit der Kugel gegenüber einem Glied (kleiner = schwerer)
  nodes: [],
  segment: 0,
  grabbedFrom: null,
  whipped: false,
  lastTime: 0
}
function resetRope() {
  rope.nodes = Array.from({ length: rope.links + 1 }, (_, i) => { const y = rope.restLength * i / rope.links; return { x: 0, y, px: 0, py: y } })
  rope.segment = rope.restLength / rope.links
}
function stepRope(time, dt) {
  const nodes = rope.nodes
  const last = rope.links
  const ball = nodes[last]
  const phase = (time % 3600) / 3600
  const held = phase < 0.18
  if (held) {
    // Hand führt die Kugel: vom aktuellen Platz gerade nach unten, dann festhalten
    if (!rope.grabbedFrom) rope.grabbedFrom = { x: ball.x, y: ball.y }
    rope.whipped = false
    const e = pullEase(Math.min(1, phase / 0.14))
    const from = rope.grabbedFrom
    ball.px = ball.x; ball.py = ball.y
    ball.x = from.x * (1 - e)
    ball.y = from.y + (rope.restLength + rope.pullDepth - from.y) * e
    // Glieder minimal kürzer als der Abstand: die Leine ist straff gespannt
    rope.segment = Math.max(Math.hypot(ball.x, ball.y), rope.restLength) / rope.links * 0.995
  } else {
    rope.grabbedFrom = null
    const seconds = (phase - 0.18) * 3.6
    const r = Math.min(1, seconds / rope.retract)
    rope.segment = (rope.restLength + rope.pullDepth * (1 - r) ** 2) / rope.links
    if (!rope.whipped) {
      // kleiner seitlicher Impuls, damit die Leine nicht exakt senkrecht zurückschnellt
      rope.whipped = true
      const side = Math.random() < 0.5 ? -1 : 1
      nodes.forEach((node, i) => { node.px -= side * Math.sin(Math.PI * i / last) * 0.12 })
    }
  }
  // Verlet-Integration
  for (let i = 1; i <= last; i++) {
    if (i === last && held) continue
    const node = nodes[i]
    const vx = (node.x - node.px) * rope.damping
    const vy = (node.y - node.py) * rope.damping
    node.px = node.x; node.py = node.y
    node.x += vx
    node.y += vy + rope.gravity * dt * dt
  }
  // Nur Dehnung korrigieren (Seil, kein Stab)
  for (let pass = 0; pass < 30; pass++) {
    nodes[0].x = 0; nodes[0].y = 0
    for (let i = 0; i < last; i++) {
      const a = nodes[i]
      const b = nodes[i + 1]
      const dx = b.x - a.x
      const dy = b.y - a.y
      const dist = Math.hypot(dx, dy)
      if (dist <= rope.segment || dist === 0) continue
      const wa = i === 0 ? 0 : 1
      const wb = i + 1 === last ? (held ? 0 : rope.ballWeight) : 1
      if (wa + wb === 0) continue
      const diff = (dist - rope.segment) / dist / (wa + wb)
      a.x += dx * diff * wa; a.y += dy * diff * wa
      b.x -= dx * diff * wb; b.y -= dy * diff * wb
    }
  }
}
function drawRope() {
  const nodes = rope.nodes
  let d = `M${nodes[0].x.toFixed(2)} ${nodes[0].y.toFixed(2)}`
  for (let i = 1; i < nodes.length - 1; i++) {
    const mx = (nodes[i].x + nodes[i + 1].x) / 2
    const my = (nodes[i].y + nodes[i + 1].y) / 2
    d += ` Q${nodes[i].x.toFixed(2)} ${nodes[i].y.toFixed(2)} ${mx.toFixed(2)} ${my.toFixed(2)}`
  }
  const end = nodes[nodes.length - 1]
  const prev = nodes[nodes.length - 2]
  d += ` L${end.x.toFixed(2)} ${end.y.toFixed(2)}`
  // Kugel hängt in Verlängerung des letzten Glieds
  const len = Math.hypot(end.x - prev.x, end.y - prev.y) || 1
  cordPath.value?.setAttribute('d', d)
  cordBall.value?.setAttribute('cx', (end.x + (end.x - prev.x) / len * 1.17).toFixed(2))
  cordBall.value?.setAttribute('cy', (end.y + (end.y - prev.y) / len * 1.17).toFixed(2))
}
function startCord() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  resetRope()
  const step = 1 / 240
  const loop = () => {
    const now = document.timeline.currentTime ?? performance.now()
    // Nach Pause (z. B. Tab im Hintergrund) nicht nachrechnen, sondern weitermachen
    let from = rope.lastTime && now - rope.lastTime < 200 ? rope.lastTime : now - step * 1000
    while (from + step * 1000 <= now) { from += step * 1000; stepRope(from, step) }
    rope.lastTime = from
    drawRope()
    cordFrame = requestAnimationFrame(loop)
  }
  cordFrame = requestAnimationFrame(loop)
}
// Schnee: wenige weiße Flocken, die ganz langsam fallen (eigene Schleife auf derselben Zeichenfläche)
const showSnow = true
let snowFrame = 0
let snowResize
function startSnow() {
  const canvas = goldRain.value
  if (!canvas || !showSnow) return
  const context = canvas.getContext('2d')
  // Anzahl der Flocken und Fallzeit von oben nach unten (Sekunden)
  const flakeCount = 28
  const fallSeconds = 45
  let width = 0
  let height = 0
  let flakes = []
  let last = 0
  const makeFlake = (anywhere) => {
    const size = (0.6 + Math.random() * 0.9) * width / 90
    return { x: Math.random() * width, y: anywhere ? Math.random() * height : -size * 2, size, speed: (0.75 + Math.random() * 0.5) * height / fallSeconds, sway: Math.random() * Math.PI * 2, swaySpeed: 0.3 + Math.random() * 0.4 }
  }
  const resize = () => {
    const ratio = window.devicePixelRatio || 1
    width = canvas.clientWidth
    height = canvas.clientHeight
    canvas.width = Math.round(width * ratio)
    canvas.height = Math.round(height * ratio)
    context.setTransform(ratio, 0, 0, ratio, 0, 0)
    flakes = Array.from({ length: flakeCount }, () => makeFlake(true))
  }
  const draw = (time) => {
    const seconds = last ? Math.min((time - last) / 1000, 0.1) : 0
    last = time
    context.clearRect(0, 0, width, height)
    context.fillStyle = '#fff'
    context.shadowColor = 'rgba(0, 0, 0, .28)'
    context.shadowBlur = width / 120
    for (const flake of flakes) {
      context.beginPath()
      context.arc(flake.x + Math.sin(flake.sway) * flake.size * 2, flake.y, flake.size / 2, 0, Math.PI * 2)
      context.fill()
      if (!reducedMotion) {
        flake.y += flake.speed * seconds
        flake.sway += flake.swaySpeed * seconds
        if (flake.y > height + flake.size * 2) Object.assign(flake, makeFlake(false))
      }
    }
    if (!reducedMotion) snowFrame = requestAnimationFrame(draw)
  }
  resize()
  snowResize = new ResizeObserver(() => { resize(); if (reducedMotion) draw(0) })
  snowResize.observe(canvas)
  snowFrame = requestAnimationFrame(draw)
}
onMounted(() => { startGoldRain(); startSnow(); startCord() })
onBeforeUnmount(() => { clearTimeout(timer); clearTimeout(burstTimer); cancelAnimationFrame(rainFrame); rainResize?.disconnect(); cancelAnimationFrame(snowFrame); cancelAnimationFrame(cordFrame); snowResize?.disconnect(); resetFiles() })
</script>
<template>
  <div class="example" :class="{ 'poster-only': posterOnly }">
    <div class="example-layout">
      <div v-if="!posterOnly" class="figure-gallery-section">
        <h3>Schritt 1 – Figur aus einfachen geometrischen Formen entwerfen, zunächst zeichnerisch und anschließend in Figma umsetzen.</h3>
      <div class="figure-gallery" aria-label="Die beiden Weihnachtskreaturen">
        <div v-for="(name, index) in ['Figur 1', 'Figur 2']" :key="name" class="gallery-figure" role="img" :aria-label="name">
          <WeihnachtskreaturTeil v-for="part in ['kopf', 'koerper', 'beine']" :key="part" :part="part" :character="index" />
        </div>
      </div>
        <h3 class="animation-heading">Schritt 2 – Figur animieren.</h3>
        <div class="figure-gallery figure-gallery-animated" aria-label="Die beiden animierten Weihnachtskreaturen">
          <div v-for="(name, index) in ['Figur 1', 'Figur 2']" :key="name" class="gallery-figure" role="img" :aria-label="`Animierte Figur: ${name}`">
            <WeihnachtskreaturTeil v-for="part in ['kopf', 'koerper', 'beine']" :key="part" :part="part" :character="index" />
          </div>
        </div>
      </div>
    <div class="poster-section">
      <h3 v-if="!posterOnly">Schritt 3 – Wir machen daraus ein animiertes Mix-and-Match Plakat und stellen es neben der Haupttreppe auf einem großen Bildschirm aus.</h3>
    <div ref="poster" class="poster" :style="edgeColors" aria-label="Beispiel für das animierte Mix-and-Match-Weihnachtsbuch">
      <div class="poster-inner"><div class="poster-head"><h2><span class="tape tape-title poster-title-first">Christmas Creatures</span><br><span class="tape tape-title tape-accent"><span class="gold-text">All Mixed Up</span></span></h2>
      </div>
        <canvas ref="goldRain" class="gold-rain" aria-hidden="true"></canvas>
        <div class="creature" role="img" :aria-label="`Gemischte Weihnachtskreatur aus Kopf, Körper und Beinen`">
          <!-- Farbflächen liegen unter dem Goldregen, die Figurteile darüber -->
          <div class="backdrops" aria-hidden="true">
            <div v-for="piece in pieces" :key="piece.key" class="backdrop-cell" :class="`backdrop-${piece.key}`">
              <Transition :name="piece.key === 'koerper' ? 'band-right' : 'band-left'">
                <div :key="`${piece.uploaded ? piece.url : 'svg'}-${piece.position}`" class="backdrop-fill" :style="piece.backdrop ? { backgroundColor: piece.backdrop } : null"></div>
              </Transition>
            </div>
          </div>
          <!-- Namen als Etikett beim jeweiligen Abschnitt: Vorname und Nachname untereinander -->
          <div class="section-labels">
            <div v-for="piece in pieces" :key="piece.key" class="section-label-cell">
              <Transition name="credit" mode="out-in">
                <div :key="piece.position" class="tape section-label"><span>{{ artists[piece.position % artists.length][0] }}</span><span>{{ artists[piece.position % artists.length][1] }}</span></div>
              </Transition>
            </div>
          </div>
          <div v-for="piece in pieces" :key="piece.key" class="piece" :class="piece.key">
            <Transition :name="piece.key === 'koerper' ? 'slide-right' : 'slide-left'">
              <div :key="`${piece.uploaded ? piece.url : 'svg'}-${piece.position}`" class="piece-layer" :style="piece.backdrop ? { color: textColor(piece.backdrop) } : null">
                <div v-if="piece.uploaded" class="piece-art" :class="piece.animated ? null : `move-${movements[piece.key]}`" :style="{ backgroundImage: `url('${piece.url}')` }"></div>
                <WeihnachtskreaturTeil v-else :part="piece.key" :character="piece.position" />
              </div>
            </Transition>
          </div>
          <svg class="puppet-cord" viewBox="-12 0 24 50" aria-hidden="true"><path ref="cordPath" class="cord-line" d="M0 0 L0 34.2" /><circle ref="cordBall" class="cord-end" cx="0" cy="35.4" r="1.17" /></svg>
        </div>
        <div class="poster-bottom"><div class="footer-tapes"><strong class="tape poster-signature">First Moves!</strong><span class="tape footer-line">Berufskolleg Grafikdesign · Animationsklasse 2026/27 · M. Heckel</span></div></div>
      </div>
    </div>
    </div>
    </div>

  </div>
</template>
<style scoped>
.poster-only.example { margin: 0; max-width: none; height: 100%; }.poster-only .example-layout { display: block; height: 100%; }.poster-only .poster-section { height: 100%; }.poster-only .poster { width: auto; height: 100%; max-width: 100%; }
.example { margin: 36px auto; max-width: 900px; }.example-layout { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 290px); gap: 32px; align-items: center; justify-content: center; }.poster-section { width: 100%; }.poster-section h3 { margin: 0 0 24px; text-align: center; font-size: 19px; }.figure-gallery-section { width: 100%; }.figure-gallery-section h3 { margin: 0 0 24px; text-align: center; font-size: 19px; }.figure-gallery-section h3.animation-heading { margin: 24px 0 0; }.figure-gallery { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); align-items: center; width: 100%; }.gallery-figure { display: grid; grid-template-rows: 265.2fr 180fr 195fr; width: 100%; aspect-ratio: 720 / 640.2; min-width: 0; }.gallery-figure > * { min-width: 0; min-height: 0; }.figure-gallery:not(.figure-gallery-animated) :deep(*) { animation: none !important; }.figure-gallery-animated { margin-top: 24px; } @media (max-width: 700px) { .example-layout { grid-template-columns: minmax(0, 430px); gap: 24px; }.figure-gallery { max-width: 430px; justify-self: center; } }.poster { width: min(100%, 430px); aspect-ratio: 9/16; margin: auto; overflow: hidden; /* Papiertextur: feine Körnung und leichte Wolkigkeit auf Naturweiß */ background: url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='f'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .32 0 0 0 0 .28 0 0 0 0 .22 0 0 0 .6 -.2'/></filter><rect width='100%25' height='100%25' filter='url(%23f)'/></svg>"), url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='600' height='600'><filter id='c'><feTurbulence type='fractalNoise' baseFrequency='.008' numOctaves='4' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .45 0 0 0 0 .4 0 0 0 0 .3 0 0 0 .35 -.1'/></filter><rect width='100%25' height='100%25' filter='url(%23c)'/></svg>"), #f6f2ea; color: #000; container-type: inline-size; }.poster:fullscreen { width: auto; height: 100vh; max-width: 100vw; aspect-ratio: 9/16; margin: auto; }.poster-inner { height: 100%; box-sizing: border-box; padding: 8%; display: flex; flex-direction: column; }.eyebrow { font-size: clamp(8px,2.4cqw,11px); letter-spacing: .12em; font-weight: 700; margin: 0 0 5%; color: #b92432; }.poster h2 { text-align: left; color: #000; font: 400 7cqw/1.02 'Permanent', cursive; letter-spacing: -.05em; margin: 0; }.poster h2 span { color: inherit; }.poster h2 .poster-title-first { white-space: nowrap; }.subtitle { font-size: clamp(11px,3.4cqw,15px); margin: 5% 0 7%; line-height: 1.3; }.creature { position: relative; width: 100cqw; align-self: center; margin: auto 0; aspect-ratio: 720 / 710.4; flex: 0 0 auto; background: transparent; display: grid; grid-template-rows: 265.2fr 180fr 265.2fr; overflow: visible; }.piece { position: relative; min-width: 0; min-height: 0; overflow: hidden; background: transparent; }.puppet-cord { position: absolute; z-index: 3; width: 24cqw; height: 50cqw; top: 62.67%; bottom: auto; left: calc(50% + 7cqw); transform: translateX(-50%); overflow: visible; pointer-events: none; }.cord-line { fill: none; stroke: var(--footer-color, #000); stroke-width: .47; stroke-linecap: round; transition: stroke .75s; }.cord-end { fill: #e5bd60; }.piece { z-index: 2; }
.poster { position: relative; }
.gold-rain { position: absolute; inset: 0; width: 100%; height: 100%; z-index: 1; pointer-events: none; }
.backdrops { position: absolute; inset: 0; z-index: 0; display: grid; grid-template-rows: 265.2fr 180fr 265.2fr; }
.backdrop-cell { position: relative; overflow: hidden; }
.backdrop-fill { position: absolute; inset: 0; }
/* Kopf-Fläche nach oben, Beine-Fläche nach unten bis an den Plakatrand verlängern (seitlich weiter beschnitten) */
.backdrop-kopf, .backdrop-beine { overflow: visible; }
.backdrop-kopf { clip-path: inset(-400cqw 0 0 0); }
.backdrop-beine { clip-path: inset(0 0 -400cqw 0); }
.backdrop-kopf .backdrop-fill { top: -400cqw; }
.backdrop-beine .backdrop-fill { bottom: -400cqw; }
.poster-bottom { color: #000; }
/* Halbtransparente weiße Felder hinter Titel/Namen und Fußzeile; Text bleibt an seiner Position */
/* Etiketten: jede Textzeile auf einem eigenen weißen Streifen, leicht schräg wie aufgeklebt */
.tape { display: inline-block; padding: .08em .32em .12em; background: #fff; color: #000; box-shadow: 0 .35cqw .9cqw rgba(0, 0, 0, .18); }
.poster-head { position: relative; z-index: 2; }
.tape-title { margin-left: -.32em; }
.poster h2 .tape-title:first-child { transform: rotate(-1.2deg); }
.poster h2 .tape-accent { margin-top: .9cqw; transform-origin: 20% 50%; animation: pull-title 3.6s linear infinite; }
/* „All Mixed Up“: weiße Schrift auf schwarzem Streifen */
.poster h2 .tape-accent { background: #000; }
.poster h2 .gold-text { color: #fff; }
@keyframes pull-title { 0%, 100% { transform: rotate(1deg) translateY(0); animation-timing-function: cubic-bezier(.15,.85,.35,1); } 18% { transform: rotate(-1.6deg) translateY(.5cqw); animation-timing-function: cubic-bezier(.45,0,.55,1); } }
.footer-tapes { display: flex; flex-direction: column; align-items: flex-start; gap: .8cqw; }
.footer-line { margin-left: -.32em; font-size: max(8px, 2.35cqw); font-weight: 500; letter-spacing: .01em; transform: rotate(.6deg); }
.section-labels { position: absolute; inset: 0; z-index: 4; display: grid; grid-template-rows: 265.2fr 180fr 265.2fr; pointer-events: none; }
.section-label-cell { display: flex; align-items: center; padding-left: 6cqw; }
.section-label { display: flex; flex-direction: column; align-items: flex-start; font-size: max(9px, 3cqw); line-height: 1.15; font-weight: 500; padding: .45em .7em .5em; }
.section-label-cell:nth-child(1) { transform: rotate(-4deg); }
.section-label-cell:nth-child(2) { transform: rotate(3.5deg); }
.section-label-cell:nth-child(3) { transform: rotate(-3deg); }
.credit-enter-active { animation: credit-pop .6s both; }
.credit-leave-active { transition: opacity .25s, transform .25s; }
.credit-leave-to { opacity: 0; transform: translateX(-12%); }
/* Neuer Name springt herein und federt kurz nach, wie die Figurteile beim Einrasten */
@keyframes credit-pop { 0% { opacity: 0; transform: translateX(18%) rotate(4deg); } 55% { opacity: 1; transform: translateX(-3%) rotate(-2deg); } 78% { transform: translateX(1%) rotate(1deg); } 100% { transform: none; } }
@media (prefers-reduced-motion: reduce) { .credit-enter-active, .credit-leave-active { transition: none; animation: none; } .tape-accent, .poster h2 .gold-text { animation: none; } }
.poster h2, .poster-bottom { position: relative; z-index: 2; }.koerper::before, .beine::before { content: ""; position: absolute; z-index: 3; top: 0; left: 0; right: 0; height: max(1px, .23cqw); background: #000; pointer-events: none; }.beine { overflow: visible; }/* Figur nach rechts versetzt, damit links Platz für die Etiketten ist (Leine wandert mit) */
.piece-layer { position: absolute; inset: 0; translate: 7cqw 0; }.piece-layer > :deep(.figure-part) { transform: none; transform-origin: center; }.slide-left-enter-active, .slide-left-leave-active, .slide-right-enter-active, .slide-right-leave-active { transition: transform .75s cubic-bezier(.65, 0, .35, 1); }.slide-left-enter-from, .slide-right-leave-to { transform: translateX(100%); }.slide-left-leave-to, .slide-right-enter-from { transform: translateX(-100%); }
.band-left-enter-active, .band-left-leave-active, .band-right-enter-active, .band-right-leave-active { transition: transform .75s cubic-bezier(.65, 0, .35, 1); }
.band-left-enter-from, .band-right-leave-to { transform: translateX(100%); }
.band-left-leave-to, .band-right-enter-from { transform: translateX(-100%); }
/* Einrasten mit seitlichem Federn: über das Ziel hinausgleiten, dann zur Seite zurückfedern und auspendeln */
.slide-left-enter-active { transition: none; animation: piece-in-left 1.05s both; }
.slide-right-enter-active { transition: none; animation: piece-in-right 1.05s both; }
@keyframes piece-in-left { 0% { transform: translateX(100%); animation-timing-function: cubic-bezier(.65, 0, .35, 1); } 66% { transform: translateX(-4%); animation-timing-function: cubic-bezier(.3, 0, .5, 1); } 80% { transform: translateX(1.5%); animation-timing-function: cubic-bezier(.5, 0, .5, 1); } 91% { transform: translateX(-0.5%); animation-timing-function: cubic-bezier(.5, 0, .5, 1); } 100% { transform: translateX(0); } }
@keyframes piece-in-right { 0% { transform: translateX(-100%); animation-timing-function: cubic-bezier(.65, 0, .35, 1); } 66% { transform: translateX(4%); animation-timing-function: cubic-bezier(.3, 0, .5, 1); } 80% { transform: translateX(-1.5%); animation-timing-function: cubic-bezier(.5, 0, .5, 1); } 91% { transform: translateX(0.5%); animation-timing-function: cubic-bezier(.5, 0, .5, 1); } 100% { transform: translateX(0); } }.piece-art { position: absolute; inset: 0; background-repeat: no-repeat; background-size: contain; background-position: center; transform-origin: center; }.move-wackeln { animation: wiggle 2.8s ease-in-out infinite; }.move-schweben { animation: float 2.8s ease-in-out infinite; }.move-pulsieren { animation: pulse 2.8s ease-in-out infinite; }.poster-bottom { margin-top: auto; display: flex; align-items: end; justify-content: space-between; gap: 1.86cqw; font-size: max(9px, 2.9cqw); line-height: 1.35; font-weight: 400; }.poster-bottom .poster-signature { margin-left: -.32em; transform: rotate(-1deg); color: #000; font: 400 max(14px, 5.2cqw)/1.2 'Permanent', cursive; }.poster-artist { position: absolute; z-index: 4; right: 3cqw; top: 50%; transform: translateY(-50%); text-align: right; font-size: max(8px, 2.6cqw); line-height: 1.4; color: inherit; }.kopf .poster-artist, .beine .poster-artist { left: 3cqw; right: auto; text-align: left; }.artist-row { position: relative; width: 14cqw; height: 2.8em; overflow: hidden; white-space: nowrap; }.artist-row span { position: absolute; inset: 0; display: block; }.artist-left-enter-active, .artist-left-leave-active, .artist-right-enter-active, .artist-right-leave-active { transition: transform .75s cubic-bezier(.65, 0, .35, 1); }.artist-left-enter-from, .artist-right-leave-to { transform: translateX(100%); }.artist-left-leave-to, .artist-right-enter-from { transform: translateX(-100%); }.poster-bottom b { font-weight: 800; }.poster-bottom strong small { display: block; font-size: .45em; letter-spacing: .08em; } .poster-bottom strong { color: #c62837; font-size: max(18px, 5cqw); white-space: nowrap; }.controls { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 16px; }.controls button,.upload button,.upload-file { border: 1px solid #b6c8b7; border-radius: 6px; background: white; color: #20553a; padding: 9px 12px; font: inherit; cursor: pointer; }.caption { font-size: 14px; color: #526166; }.upload { margin-top: 20px; border: 1px solid #d5e0d5; border-radius: 8px; padding: 14px; }.upload summary { cursor: pointer; font-weight: 600; }.upload-row { display: flex; gap: 10px; flex-wrap: wrap; align-items: center; margin: 12px 0; }.upload-row span { font-size: 13px; }.upload-row select { padding: 6px; font: inherit; }.upload-file input { position: absolute; width: 1px; height: 1px; opacity: 0; }.upload-file:focus-within { outline: 2px solid #20553a; }.upload p { line-height: 1.5; }.piece-art { transition: background-position .2s ease; }
@keyframes pull-cord { 0%, 100% { transform: translateY(0); animation-timing-function: cubic-bezier(.15,.85,.35,1); } 18% { transform: translateY(8.5cqw); animation-timing-function: cubic-bezier(.45,0,.55,1); } } @keyframes wiggle { 0%,100% { transform: rotate(-1.5deg); } 50% { transform: rotate(1.5deg); } } @keyframes float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-.93cqw); } } @keyframes pulse { 0%,100% { transform: scale(1); } 50% { transform: scale(1.035); } } @media (prefers-reduced-motion: reduce) { .artist-left-enter-active, .artist-left-leave-active, .artist-right-enter-active, .artist-right-leave-active { transition: none; } .piece-art { animation: none; transition: none; } .slide-left-enter-active, .slide-left-leave-active, .slide-right-enter-active, .slide-right-leave-active, .band-left-enter-active, .band-left-leave-active, .band-right-enter-active, .band-right-leave-active { transition: none; animation: none; } }
</style>
