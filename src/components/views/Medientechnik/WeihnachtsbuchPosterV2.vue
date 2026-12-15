<script setup>
import { computed, onMounted, onBeforeUnmount, reactive, ref } from 'vue'
import { buildPart } from './weihnachtsHampelmann.js'
// posterOnly: nur das Plakat zeigen (z. B. als interaktive Demo im Unterrichtsbaukasten)
// film: Filmmodus – erst alle Figuren laden, dann auf start() warten; meldet jede Phase über das Ereignis „status“
const props = defineProps({ posterOnly: { type: Boolean, default: false }, film: { type: Boolean, default: false } })
const emit = defineEmits(['status'])
const poster = ref(null)
const cordPath = ref(null)
const cordBall = ref(null)
const goldRain = ref(null)
// Eigene Bilder (Upload); die Schülerfiguren kommen aus dem Ordner src/assets/weihnachtskreaturen
const library = ref({ kopf: [], koerper: [], beine: [] })
const picks = ref({ kopf: 0, koerper: 0, beine: 0 })
const movements = ref({ kopf: 'wackeln', koerper: 'pulsieren', beine: 'schweben' })
const labels = { kopf: 'Kopf', koerper: 'Körper', beine: 'Beine' }
// Schülerfiguren: Dateien heißen Vorname_Nachname_Kopf.svg / _Koerper.svg / _Beine.svg.
// Neue Dateien im Ordner erscheinen ohne Codeänderung. Die SVGs werden nur als URL eingebunden (nicht inline).
const figureFiles = import.meta.glob('@/assets/weihnachtskreaturen/*.svg', { eager: true, query: '?url', import: 'default' })
const partByFileName = { Kopf: 'kopf', Koerper: 'koerper', Beine: 'beine' }
// Dateinamen enthalten keine Umlaute: Anzeigeschreibweise der Namen
const spelling = { Goehner: 'Göhner', Lisske: 'Lißke', Ruemmele: 'Rümmele' }
const displayName = word => spelling[word] || word
function loadFigures() {
  const byPerson = new Map()
  for (const [path, url] of Object.entries(figureFiles).sort(([a], [b]) => a.localeCompare(b, 'de'))) {
    const words = path.split('/').pop().replace(/\.svg$/i, '').split('_')
    const part = partByFileName[words.pop()]
    if (!part || words.length < 2) { console.warn(`Weihnachtsplakat: Dateiname passt nicht zum Muster Vorname_Nachname_Teil.svg und wird übersprungen: ${path}`); continue }
    const id = words.join('_')
    if (!byPerson.has(id)) byPerson.set(id, { id, first: displayName(words[0]), last: words.slice(1).map(displayName).join(' ') })
    byPerson.get(id)[part] = url
  }
  // Nur vollständige Figuren (Kopf, Körper und Beine) kommen ins Plakat
  return [...byPerson.values()].filter(figure => {
    const missing = Object.keys(labels).filter(key => !figure[key])
    if (missing.length) console.warn(`Weihnachtsplakat: Figur von ${figure.first} ${figure.last} ist unvollständig und wird übersprungen (es fehlt: ${missing.map(key => labels[key]).join(', ')}).`)
    return missing.length === 0
  })
}
const figures = loadFigures()
// Alle Teile eines Abschnitts: zuerst die Schülerfiguren, danach eigene Uploads
const partList = key => [
  ...figures.map(figure => ({ url: figure[key], id: figure.id, first: figure.first, last: figure.last, animated: true, student: true })),
  ...library.value[key].map(item => ({ ...item, first: 'Eigenes', last: 'Bild', student: false }))
]
const partCount = key => partList(key).length
// Schülerfiguren als Ebenen (weihnachtsHampelmann.js): Hintergrund transparent; Kopf behält seine eigene Animation,
// Körper und Beine sind still und in Mitte, linke und rechte Seite zerlegt (Hampelmann: Arme und Beine drehen sich).
const layersOf = reactive({})
const preloaded = new Map()
// Ebenen erzeugen, vorladen und dekodieren, damit beim Einfahren der Teile nichts flackert
function preload(url, key, figureId) {
  if (!url || preloaded.has(url)) return
  const ready = buildPart(url, key, figureId).catch(() => [{ src: url, kind: 'static' }]).then(async layers => {
    await Promise.all(layers.map(layer => { const image = new Image(); image.src = layer.src; return image.decode().catch(() => {}) }))
    layersOf[url] = layers
  })
  preloaded.set(url, ready)
}
// Hampelmann im Takt der Zugschnur: Animationen auf die Dokument-Zeitachse legen (gleiche Phase wie die Schnur)
function alignJack(event) {
  for (const animation of event.target.getAnimations?.() || []) if (animation.animationName?.startsWith('jack-')) animation.startTime = 0
}
// Namensfarbe passend zur Helligkeit des Hintergrunds (schwarze Schrift auf Hell, weiße auf Dunkel)
function textColor(hex) {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.3 ? '#000' : '#fff'
}
const pieces = computed(() => Object.keys(labels).map(key => {
  const list = partList(key)
  const item = list[picks.value[key] % Math.max(list.length, 1)] || {}
  // Schülerfiguren erst zeigen, wenn die bereinigte (transparente) Fassung bereitsteht
  const layers = item.student ? layersOf[item.url] || [] : item.url ? [{ src: item.url, kind: 'static' }] : []
  return { key, label: labels[key], url: item.url || '', layers, first: item.first || '', last: item.last || '', animated: !!item.animated, student: !!item.student, position: picks.value[key], backdrop: null }
}))
let reducedMotion = false
// Durchlauf: ganze Figur (7 s) → Kopf bleibt, Körper und Beine werden wie am Spielautomaten gemischt
// (gegenläufig, erst schnell, dann langsamer, gemeinsames Einrasten) → Mischung (7 s) → nächste ganze Figur
const WHOLE_MS = 7000
const MIX_MS = 7000
// Gemischte Bänder: laufen gemeinsam im selben Takt und rasten gleichzeitig ein
const MIXED = ['koerper', 'beine']
// Spielautomat: Dauer des Ratterns (ms), schnellster und langsamster Takt (ms je Teil)
const SPIN_MS = 2600
const SPIN_FAST = 60
const SPIN_SLOW = 520
// Dauer des aktuellen Takts: steuert die Schiebe-Animation (durchgehende Bewegung ohne Pausen)
const spinMs = ref(SPIN_FAST)
const figureIndex = ref(0)
const spinning = reactive({ kopf: false, koerper: false, beine: false })
let cycleTimer
const spinTimers = {}
const figureTotal = () => Math.max(1, ...Object.keys(labels).map(partCount))
function wholeFigure(index) {
  const next = {}
  for (const key of Object.keys(labels)) next[key] = index % Math.max(partCount(key), 1)
  return next
}
// Zufällige Mischung: Kopf der aktuellen Figur bleibt, Körper und Beine neu – nicht wieder die ganze Figur
function randomMix(whole) {
  const canChange = MIXED.some(key => partCount(key) > 1)
  let next
  do {
    next = { ...whole }
    for (const key of MIXED) next[key] = Math.floor(Math.random() * Math.max(partCount(key), 1))
  } while (canChange && MIXED.every(key => next[key] === whole[key]))
  return next
}
const preloadPicks = chosen => Object.keys(labels).forEach(key => {
  const item = partList(key)[chosen[key]]
  if (item?.student) preload(item.url, key, item.id)
})
// Beim Rattern nur Teile zeigen, die schon fertig geladen sind (sonst bliebe das Band kurz leer)
function randomReady(key, avoid) {
  const list = partList(key)
  const ready = list.map((item, index) => index).filter(index => index !== avoid && (!list[index].student || layersOf[list[index].url]))
  const pool = ready.length ? ready : list.map((item, index) => index)
  return pool[Math.floor(Math.random() * pool.length)]
}
let upcomingMix = null
function showWholeFigure(index) {
  clearTimers()
  const total = figureTotal()
  figureIndex.value = ((index % total) + total) % total
  picks.value = wholeFigure(figureIndex.value)
  preloadPicks(picks.value)
  // Ergebnis der nächsten Mischung und die nächste Figur schon jetzt vorladen
  upcomingMix = randomMix(picks.value)
  preloadPicks(upcomingMix)
  preloadPicks(wholeFigure((figureIndex.value + 1) % total))
  snap()
  report('ganz')
  cycleTimer = setTimeout(startMix, WHOLE_MS)
}
// Takte des Spielautomaten: erst schnell, dann gleichmäßig langsamer (quadratisch), danach Einrasten
function spinSteps() {
  const steps = []
  for (let t = 0; t < SPIN_MS;) {
    const step = SPIN_FAST + (SPIN_SLOW - SPIN_FAST) * (t / SPIN_MS) ** 2
    steps.push(step)
    t += step
  }
  return steps
}
// Dauer eines Durchgangs je Figur (ganze Figur + Rattern + Mischung) in ms
const cycleMs = () => WHOLE_MS + (reducedMotion ? 0 : spinSteps().reduce((sum, step) => sum + step, 0)) + MIX_MS
// Phase nach außen melden (Filmmodus: Zähler neben dem Plakat)
function report(phase) {
  const figure = figures[figureIndex.value]
  emit('status', { phase, figure: figureIndex.value + 1, total: figureTotal(), name: figure ? `${figure.first} ${figure.last}` : '', cycleMs: cycleMs() })
}
// Filmmodus: Durchlauf bei Figur 1 starten
function start() { showWholeFigure(0) }
defineExpose({ start })
function startMix() {
  const final = upcomingMix || randomMix(picks.value)
  const nextFigure = () => showWholeFigure(figureIndex.value + 1)
  if (reducedMotion) {
    picks.value = final
    cycleTimer = setTimeout(nextFigure, MIX_MS)
    return
  }
  const steps = spinSteps()
  report('mischt')
  for (const key of MIXED) spinning[key] = true
  let i = 0
  const tick = () => {
    if (i >= steps.length) {
      // Einrasten: beide Teile gleichzeitig mit Federn, danach Mischung anzeigen
      for (const key of MIXED) spinning[key] = false
      picks.value = { ...picks.value, ...Object.fromEntries(MIXED.map(key => [key, final[key]])) }
      snap()
      report('mischung')
      cycleTimer = setTimeout(nextFigure, MIX_MS)
      return
    }
    spinMs.value = steps[i]
    picks.value = { ...picks.value, ...Object.fromEntries(MIXED.map(key => [key, randomReady(key, picks.value[key])])) }
    spinTimers.spin = setTimeout(tick, steps[i])
    i++
  }
  tick()
}
function clearTimers() {
  clearTimeout(cycleTimer)
  for (const key of Object.keys(spinTimers)) clearTimeout(spinTimers[key])
  for (const key of Object.keys(labels)) spinning[key] = false
}
// Konfetti-Schwall genau beim Einrasten (die Teile sitzen nach ca. 0,7 s)
function snap() {
  clearTimeout(burstTimer)
  burstTimer = setTimeout(() => burstGoldRain(), 700)
}
// Alle Figuren nacheinander im Hintergrund vorbereiten, damit beim Rattern alle Teile bereitstehen
async function preloadAll() {
  for (const figure of figures) for (const key of Object.keys(labels)) {
    preload(figure[key], key, figure.id)
    await preloaded.get(figure[key])
  }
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
  if (items.length) showWholeFigure(0)
}
function resetFiles() {
  for (const list of Object.values(library.value)) for (const item of list) URL.revokeObjectURL(item.url)
  library.value = { kopf: [], koerper: [], beine: [] }
  figureIndex.value = 0
  picks.value = { kopf: 0, koerper: 0, beine: 0 }
}
async function fullscreen() {
  if (document.fullscreenElement === poster.value) await document.exitFullscreen()
  else if (poster.value?.requestFullscreen) await poster.value.requestFullscreen()
}
onMounted(async () => {
  reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!props.film) { showWholeFigure(0); preloadAll(); return }
  // Filmmodus: Figur 1 steht schon da, Durchlauf beginnt erst nach dem Laden aller Figuren mit start()
  picks.value = wholeFigure(0)
  await preloadAll()
  report('bereit')
})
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
onBeforeUnmount(() => { clearTimers(); clearTimeout(burstTimer); cancelAnimationFrame(rainFrame); rainResize?.disconnect(); cancelAnimationFrame(snowFrame); cancelAnimationFrame(cordFrame); snowResize?.disconnect(); resetFiles(); for (const layers of Object.values(layersOf)) for (const layer of layers) if (layer.src.startsWith('blob:')) URL.revokeObjectURL(layer.src) })
</script>
<template>
  <div class="example" :class="{ 'poster-only': posterOnly }" @animationstart="alignJack">
    <div class="example-layout">
      <div v-if="!posterOnly" class="figure-gallery-section">
        <h3>Schritt 1 – Figur aus einfachen geometrischen Formen entwerfen, zunächst zeichnerisch und anschließend in Figma umsetzen.</h3>
        <h3 class="animation-heading">Schritt 2 – Figur animieren.</h3>
        <!-- Alle vollständigen Figuren aus src/assets/weihnachtskreaturen -->
        <div class="figure-gallery figure-gallery-animated" aria-label="Alle Weihnachtskreaturen">
          <figure v-for="figure in figures" :key="`${figure.first}-${figure.last}`" class="gallery-item">
            <div class="gallery-figure" role="img" :aria-label="`Figur von ${figure.first} ${figure.last}`">
              <div v-for="key in Object.keys(labels)" :key="key" class="gallery-part">
                <div v-for="layer in layersOf[figure[key]] || []" :key="layer.src" class="piece-art piece-art-fill" :class="layer.kind !== 'static' ? `jack jack-${key}-${layer.kind}` : null" :style="{ backgroundImage: `url('${layer.src}')`, transformOrigin: layer.origin }"></div>
              </div>
            </div>
            <figcaption>{{ figure.first }} {{ figure.last }}</figcaption>
          </figure>
        </div>
      </div>
    <div class="poster-section">
      <h3 v-if="!posterOnly">Schritt 3 – Wir machen daraus ein animiertes Mix-and-Match Plakat und stellen es neben der Haupttreppe auf einem großen Bildschirm aus.</h3>
    <div ref="poster" class="poster" aria-label="Beispiel für das animierte Mix-and-Match-Weihnachtsbuch">
      <div class="poster-inner"><div class="poster-head"><p class="poster-kicker">Berufskolleg Grafikdesign</p><h2 class="poster-title"><span class="title-strong">Christmas Creatures</span> <span class="title-light">all mixed up</span></h2>
      </div>
        <canvas ref="goldRain" class="gold-rain" aria-hidden="true"></canvas>
        <div class="creature" :style="{ '--spin-ms': `${spinMs}ms` }" role="img" :aria-label="`Gemischte Weihnachtskreatur aus Kopf, Körper und Beinen`">
          <!-- Farbflächen liegen unter dem Goldregen, die Figurteile darüber -->
          <div class="backdrops" aria-hidden="true">
            <div v-for="piece in pieces" :key="piece.key" class="backdrop-cell" :class="`backdrop-${piece.key}`">
              <Transition :name="piece.key === 'koerper' ? 'band-right' : 'band-left'">
                <div :key="`${piece.url}-${piece.position}`" class="backdrop-fill" :style="piece.backdrop ? { backgroundColor: piece.backdrop } : null"></div>
              </Transition>
            </div>
          </div>
          <!-- Namen als Etikett beim jeweiligen Abschnitt: Vorname und Nachname untereinander -->
          <div class="section-labels">
            <div v-for="piece in pieces" :key="piece.key" class="section-label-cell">
              <Transition :name="spinning[piece.key] ? 'none' : 'credit'" mode="out-in">
                <div :key="piece.position" class="section-label" :style="piece.backdrop ? { color: textColor(piece.backdrop) } : null"><span class="label-first">{{ piece.first }}</span><span class="label-last">{{ piece.last }}</span></div>
              </Transition>
            </div>
          </div>
          <!-- Trennlinien über die volle Plakatbreite (Figur ist schmaler als das Plakat) -->
          <div class="band-lines" aria-hidden="true"><span></span><span></span><span></span></div>
          <div v-for="piece in pieces" :key="piece.key" class="piece" :class="piece.key">
            <Transition :name="(spinning[piece.key] ? 'spin-' : 'slide-') + (piece.key === 'koerper' ? 'right' : 'left')">
              <div :key="`${piece.url}-${piece.position}`" class="piece-layer">
                <!-- Schülerfiguren füllen ihr Band exakt (gleiches Seitenverhältnis); eigene Bilder werden eingepasst -->
                <div v-for="layer in piece.layers" :key="layer.src" class="piece-art" :class="[piece.student ? 'piece-art-fill' : null, piece.animated ? null : `move-${movements[piece.key]}`, layer.kind !== 'static' ? `jack jack-${piece.key}-${layer.kind}` : null]" :style="{ backgroundImage: `url('${layer.src}')`, transformOrigin: layer.origin }"></div>
              </div>
            </Transition>
          </div>
          <svg class="puppet-cord" viewBox="-12 0 24 50" aria-hidden="true"><path ref="cordPath" class="cord-line" d="M0 0 L0 34.2" /><circle ref="cordBall" class="cord-end" cx="0" cy="35.4" r="1.17" /></svg>
        </div>
        <div class="poster-bottom"><div class="footer-tapes"><strong class="poster-signature"><b>First</b> Moves!</strong><span class="footer-line"><b>Animationsklasse 2026/27</b> · M. Heckel</span></div></div>
      </div>
    </div>
    </div>
    </div>

  </div>
</template>
<style>
/* Version 2: klare Grotesk mit variabler Strichstärke (Inter, SIL Open Font License) */
@font-face { font-family: 'Inter V2'; src: url('@/assets/fonts/InterVariable.woff2') format('woff2'); font-weight: 100 900; font-display: swap; }
</style>
<style scoped>
.poster-only.example { margin: 0; max-width: none; height: 100%; }.poster-only .example-layout { display: block; height: 100%; }.poster-only .poster-section { height: 100%; }.poster-only .poster { width: auto; height: 100%; max-width: 100%; }
.example { margin: 36px auto; max-width: 900px; }.example-layout { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 290px); gap: 32px; align-items: center; justify-content: center; }.poster-section { width: 100%; }.poster-section h3 { margin: 0 0 24px; text-align: center; font-size: 19px; }.figure-gallery-section { width: 100%; }.figure-gallery-section h3 { margin: 0 0 24px; text-align: center; font-size: 19px; }.figure-gallery-section h3.animation-heading { margin: 24px 0 0; }.figure-gallery { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); align-items: center; width: 100%; }.gallery-figure { display: grid; grid-template-rows: 265fr 180fr 195fr; width: 100%; aspect-ratio: 720 / 640; min-width: 0; }.gallery-figure > * { min-width: 0; min-height: 0; }.figure-gallery-animated { margin-top: 24px; } @media (max-width: 700px) { .example-layout { grid-template-columns: minmax(0, 430px); gap: 24px; }.figure-gallery { max-width: 430px; justify-self: center; } }.poster { width: min(100%, 430px); aspect-ratio: 9/16; margin: auto; overflow: hidden; /* Papiertextur: feine Körnung und leichte Wolkigkeit auf Naturweiß */ background: url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='f'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .32 0 0 0 0 .28 0 0 0 0 .22 0 0 0 .6 -.2'/></filter><rect width='100%25' height='100%25' filter='url(%23f)'/></svg>"), url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='600' height='600'><filter id='c'><feTurbulence type='fractalNoise' baseFrequency='.008' numOctaves='4' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .45 0 0 0 0 .4 0 0 0 0 .3 0 0 0 .35 -.1'/></filter><rect width='100%25' height='100%25' filter='url(%23c)'/></svg>"), #f6f2ea; color: #000; container-type: inline-size; }.poster:fullscreen { width: auto; height: 100vh; max-width: 100vw; aspect-ratio: 9/16; margin: auto; }.poster-inner { height: 100%; box-sizing: border-box; padding: 8%; display: flex; flex-direction: column; }.eyebrow { font-size: clamp(8px,2.4cqw,11px); letter-spacing: .12em; font-weight: 700; margin: 0 0 5%; color: #b92432; }.poster h2 { text-align: left; color: #000; font: 400 7cqw/1.02 'Permanent', cursive; letter-spacing: -.05em; margin: 0; }.poster h2 span { color: inherit; }.poster h2 .poster-title-first { white-space: nowrap; }.subtitle { font-size: clamp(11px,3.4cqw,15px); margin: 5% 0 7%; line-height: 1.3; }.creature { position: relative; width: 100cqw; align-self: center; margin: auto 0; aspect-ratio: 720 / 640; flex: 0 0 auto; background: transparent; display: grid; grid-template-rows: 265fr 180fr 195fr; overflow: visible; }.piece { position: relative; min-width: 0; min-height: 0; overflow: hidden; background: transparent; }.puppet-cord { position: absolute; z-index: 3; width: 24cqw; height: 50cqw; top: 69.53%; bottom: auto; left: calc(50% + 10cqw); transform: translateX(-50%); overflow: visible; pointer-events: none; }.cord-line { fill: none; stroke: var(--footer-color, #000); stroke-width: .47; stroke-linecap: round; transition: stroke .75s; }.cord-end { fill: #e5bd60; }.piece { z-index: 2; }
.poster { position: relative; }
.gold-rain { position: absolute; inset: 0; width: 100%; height: 100%; z-index: 1; pointer-events: none; }
.backdrops { position: absolute; inset: 0; z-index: 0; display: grid; grid-template-rows: 265fr 180fr 195fr; }
.backdrop-cell { position: relative; overflow: hidden; }
.backdrop-fill { position: absolute; inset: 0; }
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
.section-labels { position: absolute; inset: 0; z-index: 4; display: grid; grid-template-rows: 265fr 180fr 195fr; pointer-events: none; }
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
.piece-layer { position: absolute; inset: 0; translate: 10cqw 0; }.slide-left-enter-active, .slide-left-leave-active, .slide-right-enter-active, .slide-right-leave-active { transition: transform .75s cubic-bezier(.65, 0, .35, 1); }.slide-left-enter-from, .slide-right-leave-to { transform: translateX(100%); }.slide-left-leave-to, .slide-right-enter-from { transform: translateX(-100%); }
.band-left-enter-active, .band-left-leave-active, .band-right-enter-active, .band-right-leave-active { transition: transform .75s cubic-bezier(.65, 0, .35, 1); }
.band-left-enter-from, .band-right-leave-to { transform: translateX(100%); }
.band-left-leave-to, .band-right-enter-from { transform: translateX(-100%); }
/* Einrasten mit seitlichem Federn: über das Ziel hinausgleiten, dann zur Seite zurückfedern und auspendeln */
.slide-left-enter-active { transition: none; animation: piece-in-left 1.05s both; }
.slide-right-enter-active { transition: none; animation: piece-in-right 1.05s both; }
@keyframes piece-in-left { 0% { transform: translateX(100%); animation-timing-function: cubic-bezier(.65, 0, .35, 1); } 66% { transform: translateX(-4%); animation-timing-function: cubic-bezier(.3, 0, .5, 1); } 80% { transform: translateX(1.5%); animation-timing-function: cubic-bezier(.5, 0, .5, 1); } 91% { transform: translateX(-0.5%); animation-timing-function: cubic-bezier(.5, 0, .5, 1); } 100% { transform: translateX(0); } }
@keyframes piece-in-right { 0% { transform: translateX(-100%); animation-timing-function: cubic-bezier(.65, 0, .35, 1); } 66% { transform: translateX(4%); animation-timing-function: cubic-bezier(.3, 0, .5, 1); } 80% { transform: translateX(-1.5%); animation-timing-function: cubic-bezier(.5, 0, .5, 1); } 91% { transform: translateX(0.5%); animation-timing-function: cubic-bezier(.5, 0, .5, 1); } 100% { transform: translateX(0); } }.piece-art { position: absolute; inset: 0; background-repeat: no-repeat; background-size: contain; background-position: center; transform-origin: center; }.move-wackeln { animation: wiggle 2.8s ease-in-out infinite; }.move-schweben { animation: float 2.8s ease-in-out infinite; }.move-pulsieren { animation: pulse 2.8s ease-in-out infinite; }.poster-bottom { margin-top: auto; display: flex; align-items: end; justify-content: space-between; gap: 1.86cqw; font-size: max(9px, 2.9cqw); line-height: 1.35; font-weight: 400; }.poster-bottom .poster-signature { margin-left: -.32em; transform: rotate(-1deg); color: #000; font: 400 max(14px, 5.2cqw)/1.2 'Permanent', cursive; }.poster-artist { position: absolute; z-index: 4; right: 3cqw; top: 50%; transform: translateY(-50%); text-align: right; font-size: max(8px, 2.6cqw); line-height: 1.4; color: inherit; }.kopf .poster-artist, .beine .poster-artist { left: 3cqw; right: auto; text-align: left; }.artist-row { position: relative; width: 14cqw; height: 2.8em; overflow: hidden; white-space: nowrap; }.artist-row span { position: absolute; inset: 0; display: block; }.artist-left-enter-active, .artist-left-leave-active, .artist-right-enter-active, .artist-right-leave-active { transition: transform .75s cubic-bezier(.65, 0, .35, 1); }.artist-left-enter-from, .artist-right-leave-to { transform: translateX(100%); }.artist-left-leave-to, .artist-right-enter-from { transform: translateX(-100%); }.poster-bottom b { font-weight: 800; }.poster-bottom strong small { display: block; font-size: .45em; letter-spacing: .08em; } .poster-bottom strong { color: #c62837; font-size: max(18px, 5cqw); white-space: nowrap; }.controls { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 16px; }.controls button,.upload button,.upload-file { border: 1px solid #b6c8b7; border-radius: 6px; background: white; color: #20553a; padding: 9px 12px; font: inherit; cursor: pointer; }.caption { font-size: 14px; color: #526166; }.upload { margin-top: 20px; border: 1px solid #d5e0d5; border-radius: 8px; padding: 14px; }.upload summary { cursor: pointer; font-weight: 600; }.upload-row { display: flex; gap: 10px; flex-wrap: wrap; align-items: center; margin: 12px 0; }.upload-row span { font-size: 13px; }.upload-row select { padding: 6px; font: inherit; }.upload-file input { position: absolute; width: 1px; height: 1px; opacity: 0; }.upload-file:focus-within { outline: 2px solid #20553a; }.upload p { line-height: 1.5; }.piece-art { transition: background-position .2s ease; }
@keyframes pull-cord { 0%, 100% { transform: translateY(0); animation-timing-function: cubic-bezier(.15,.85,.35,1); } 18% { transform: translateY(8.5cqw); animation-timing-function: cubic-bezier(.45,0,.55,1); } } @keyframes wiggle { 0%,100% { transform: rotate(-1.5deg); } 50% { transform: rotate(1.5deg); } } @keyframes float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-.93cqw); } } @keyframes pulse { 0%,100% { transform: scale(1); } 50% { transform: scale(1.035); } } @media (prefers-reduced-motion: reduce) { .artist-left-enter-active, .artist-left-leave-active, .artist-right-enter-active, .artist-right-leave-active { transition: none; } .piece-art { animation: none; transition: none; } .slide-left-enter-active, .slide-left-leave-active, .slide-right-enter-active, .slide-right-leave-active, .band-left-enter-active, .band-left-leave-active, .band-right-enter-active, .band-right-leave-active { transition: none; animation: none; } }

/* ---------- Version 2: moderner, klarer Look (Aufteilung unverändert) ---------- */
.poster { font-family: 'Inter V2', 'Helvetica Neue', Arial, sans-serif; background: #f3f1ec; }
.poster-inner { padding: 7% 8%; }
.poster-kicker { position: relative; z-index: 2; margin: 0 0 2.4cqw; font-size: max(8px, 2.3cqw); font-weight: 600; letter-spacing: .14em; text-transform: uppercase; color: var(--title-color, #000); transition: color .75s; }
.poster h2.poster-title { font: 400 10.2cqw/.96 'Inter V2', 'Helvetica Neue', Arial, sans-serif; letter-spacing: -.045em; color: var(--title-color, #000); transition: color .75s; }
.poster-title .title-strong { font-weight: 800; }
.poster-title .title-light { display: block; white-space: nowrap; margin-top: .2em; font-size: .75em; font-weight: 200; letter-spacing: -.03em; }
/* Etiketten ohne Klebestreifen: Vorname fett, Nachname dünn, waagerecht */
.section-label-cell:nth-child(n) { transform: none; }
.section-label { padding: 0 0 0 2.2cqw; border-left: max(1px, .35cqw) solid currentColor; background: none; box-shadow: none; font-size: max(9px, 3.4cqw); line-height: 1.05; letter-spacing: -.02em; color: #000; transition: color .75s; }
.section-label .label-first { font-weight: 750; }
.section-label .label-last { font-weight: 250; }
/* Fußzeile: Signatur groß mit Kontrast dick/dünn, darunter ruhige Zeile */
.footer-tapes { gap: 1.4cqw; color: var(--footer-color, #000); transition: color .75s; }
.poster-bottom .poster-signature { margin: 0; transform: none; color: inherit; font: 200 max(16px, 7.4cqw)/1 'Inter V2', 'Helvetica Neue', Arial, sans-serif; letter-spacing: -.045em; }
.poster-signature b { font-weight: 800; }
.footer-line { margin: 0; transform: none; font-size: max(8px, 2.3cqw); font-weight: 300; letter-spacing: .01em; }
.footer-line b { font-weight: 650; }
.koerper::before, .beine::before { height: max(1px, .15cqw); }
@keyframes credit-pop { 0% { opacity: 0; transform: translateX(12%); } 70% { opacity: 1; transform: translateX(-1.5%); } 100% { transform: none; } }
/* Figur kleiner (90 % der Breite); Farbflächen und Linien reichen weiter bis an die Plakatränder */
/* leicht nach oben, damit Abstand Titel–Figur und Schnurende–Fußzeile gleich sind */
.creature { width: 90cqw; top: -.8cqw; }
.backdrops { inset: 0 -5cqw; }
.koerper::before, .beine::before { display: none; }
.band-lines { position: absolute; inset: 0 -5cqw; z-index: 3; display: grid; grid-template-rows: 265fr 180fr 195fr; pointer-events: none; }
.band-lines span + span { border-top: max(1px, .15cqw) solid #000; }
/* Namen an derselben linken Kante wie Titel und Fußzeile, oben im Band an der Linie */
.section-label-cell { align-items: flex-start; padding: 2.4cqw 0 0 3cqw; }
/* Signatur kleiner als der Titel */
.poster-bottom .poster-signature { font-size: max(14px, 5.6cqw); }
/* Linker Rand weiter außen (5cqw): Titel, Namen und Fußzeile stehen an dieser Kante; Figur wieder größer (95 %) */
.poster-inner { padding-left: 5%; }
.creature { width: 95cqw; align-self: flex-start; margin-left: -2.5cqw; }
.backdrops, .band-lines { inset: 0 -2.5cqw; }
.section-label-cell { padding-left: 2.5cqw; }
/* Kopf-Name tiefer setzen: oben gibt es keine Trennlinie, so hat er mehr Abstand zum Titel */
.section-label-cell:first-child { padding-top: 14cqw; }
/* Schülerfiguren (SVG-Dateien): Teile stoßen nahtlos aneinander (Kopf 265, Körper 180, Beine 195 Einheiten hoch) */
.beine { overflow: hidden; }
/* Hampelmann: erhobene Arme und gespreizte Beine dürfen über ihr Band hinausragen; seitlich bleibt der Schnitt (Einfahren) */
.piece { overflow: visible; clip-path: inset(-60% 0 -60% 0); }
.jack { animation-duration: 3.6s; animation-iteration-count: infinite; animation-timing-function: linear; }
.jack-koerper-left { --jack: 40deg; animation-name: jack-swing; }
.jack-koerper-right { --jack: -40deg; animation-name: jack-swing; }
.jack-beine-left { --jack: 25deg; animation-name: jack-swing; }
.jack-beine-right { --jack: -25deg; animation-name: jack-swing; }
/* Zug an der Schnur (0–14 %): Arme hoch, Beine auseinander; halten bis 18 %; loslassen: zurückfallen und kurz nachfedern */
@keyframes jack-swing { 0% { transform: rotate(0deg); animation-timing-function: cubic-bezier(.55, 0, .3, 1); } 14%, 18% { transform: rotate(var(--jack)); animation-timing-function: cubic-bezier(.5, 0, 1, .6); } 27% { transform: rotate(calc(var(--jack) * -.12)); animation-timing-function: ease-in-out; } 34% { transform: rotate(calc(var(--jack) * .05)); animation-timing-function: ease-in-out; } 40%, 100% { transform: rotate(0deg); } }
@media (prefers-reduced-motion: reduce) { .jack { animation: none; } }
.piece-art-fill { background-size: 100% 100%; }
/* Figur ragt mit der Leine unter das Grid hinaus: etwas höher setzen, damit die Abstände oben und unten gleich bleiben */
.creature { top: -5cqw; }
/* Galerie: alle Figuren mit Namen */
.gallery-item { margin: 0; min-width: 0; }
/* Spielautomat: Körper (nach rechts) und Beine (nach links) laufen gegenläufig im selben Takt; Dauer = aktueller Takt (--spin-ms), dadurch ohne Pausen */
.spin-left-enter-active, .spin-left-leave-active, .spin-right-enter-active, .spin-right-leave-active { transition: transform var(--spin-ms, 60ms) linear; }
.spin-left-enter-from, .spin-right-leave-to { transform: translateX(100%); }
.spin-left-leave-to, .spin-right-enter-from { transform: translateX(-100%); }
.gallery-item figcaption { margin-top: 6px; text-align: center; font-size: 13px; }
.gallery-figure { gap: 0; }
.gallery-part { position: relative; min-height: 0; }
.figure-gallery-animated { gap: 16px; }
</style>
